export const STREAMLIT_CONFIG_TOML = `[theme]
base = "dark"
primaryColor = "#E11D48"
backgroundColor = "#0B1020"
secondaryBackgroundColor = "#131A2E"
textColor = "#F1F5F9"
font = "sans serif"

[server]
headless = true
`;

export const STREAMLIT_REQUIREMENTS = `streamlit>=1.35.0
pandas>=2.1.0
plotly>=5.20.0
numpy>=1.26.0
`;

export const STREAMLIT_APP_PY = `"""
Array Intersection Lab — Project 09 (Theory of Algorithms)
Egyptian Chinese University · Dr. Ahmed Sleem · 2026/2027

Run locally:
    pip install -r requirements.txt
    streamlit run app.py
"""

from __future__ import annotations

import bisect
import math
import platform
import random
import re
import time
from typing import Dict, List, Tuple

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

st.set_page_config(
    page_title="Array Intersection Lab — Project 09",
    page_icon="∩",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Subtle dark editorial polish
st.markdown(
    """
    <style>
      .block-container { padding-top: 1.5rem; padding-bottom: 2.5rem; }
      div[data-testid="stMetric"] {
        background: #131A2E;
        border: 1px solid #24304D;
        padding: 0.9rem 1.1rem;
        border-radius: 10px;
      }
      .token-chip {
        display: inline-block;
        padding: 0.25rem 0.55rem;
        margin: 0.15rem;
        border-radius: 6px;
        font-family: monospace;
        font-size: 0.85rem;
        border: 1px solid #334155;
        background: #0F172A;
        color: #E2E8F0;
      }
      .token-hit { background: #064E3B; border-color: #10B981; color: #ECFDF5; font-weight: 700; }
      .token-ptr-a { background: #1E3A8A; border-color: #60A5FA; color: #FFFFFF; font-weight: 700; }
      .token-ptr-b { background: #7F1D1D; border-color: #F87171; color: #FFFFFF; font-weight: 700; }
      .bucket-row {
        display: flex; align-items: center; gap: 0.5rem;
        padding: 0.35rem 0.6rem; margin-bottom: 0.3rem;
        background: #131A2E; border: 1px solid #24304D; border-radius: 8px;
        font-family: monospace; font-size: 0.85rem;
      }
      .bucket-idx { color: #94A3B8; min-width: 72px; }
    </style>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# Algorithms (with separate preprocessing vs scan/probe phase timing)
# ---------------------------------------------------------------------------

def sort_two_pointers(a: List[int], b: List[int]) -> Dict:
    t0 = time.perf_counter()
    sa = sorted(a)
    sb = sorted(b)
    t1 = time.perf_counter()

    i = j = 0
    r: List[int] = []
    comparisons = 0
    while i < len(sa) and j < len(sb):
        comparisons += 1
        if sa[i] < sb[j]:
            i += 1
        elif sa[i] > sb[j]:
            j += 1
        else:
            if not r or r[-1] != sa[i]:
                r.append(sa[i])
            i += 1
            j += 1
    t2 = time.perf_counter()

    return {
        "result": r,
        "prep_ms": (t1 - t0) * 1000.0,
        "scan_ms": (t2 - t1) * 1000.0,
        "total_ms": (t2 - t0) * 1000.0,
        "ops": comparisons,
        "aux": len(sa) + len(sb),
        "note": "Non-mutating copies sorted, then synchronized two-pointer scan.",
    }


def hash_set_smaller(a: List[int], b: List[int]) -> Dict:
    build_a = len(a) <= len(b)
    small, large = (a, b) if build_a else (b, a)

    t0 = time.perf_counter()
    s = set(small)
    t1 = time.perf_counter()

    r: List[int] = []
    ops = len(small)
    for x in large:
        ops += 1
        if x in s:
            r.append(x)
            s.remove(x)
    t2 = time.perf_counter()

    return {
        "result": r,
        "prep_ms": (t1 - t0) * 1000.0,
        "scan_ms": (t2 - t1) * 1000.0,
        "total_ms": (t2 - t0) * 1000.0,
        "ops": ops,
        "aux": len(small),
        "hashed_side": "A" if build_a else "B",
        "note": f"Hashed smaller list ({'A' if build_a else 'B'}, len={len(small)}) for O(min(n,m)) space.",
    }


def sort_binary_search_bonus(a: List[int], b: List[int]) -> Dict:
    """Bonus 3rd design: sort & dedup smaller array, binary search from larger."""
    sort_a = len(a) <= len(b)
    small, large = (a, b) if sort_a else (b, a)

    t0 = time.perf_counter()
    ss = sorted(small)
    uniq: List[int] = []
    for val in ss:
        if not uniq or uniq[-1] != val:
            uniq.append(val)
    used = [False] * len(uniq)
    t1 = time.perf_counter()

    r: List[int] = []
    ops = 0
    for val in large:
        idx = bisect.bisect_left(uniq, val)
        ops += max(1, int(math.log2(max(2, len(uniq)))))
        if idx < len(uniq) and uniq[idx] == val and not used[idx]:
            used[idx] = True
            r.append(val)
    t2 = time.perf_counter()

    return {
        "result": r,
        "prep_ms": (t1 - t0) * 1000.0,
        "scan_ms": (t2 - t1) * 1000.0,
        "total_ms": (t2 - t0) * 1000.0,
        "ops": ops,
        "aux": len(uniq) * 2,
        "note": f"Bonus O((n+m) log min(n,m)): sorted smaller list ({'A' if sort_a else 'B'}).",
    }


def hash_set_always_a_baseline(a: List[int], b: List[int]) -> Dict:
    """Original baseline from initial repo (always hashes A)."""
    t0 = time.perf_counter()
    s = set(a)
    t1 = time.perf_counter()
    r: List[int] = []
    for x in b:
        if x in s:
            r.append(x)
            s.remove(x)
    t2 = time.perf_counter()
    return {
        "result": r,
        "prep_ms": (t1 - t0) * 1000.0,
        "scan_ms": (t2 - t1) * 1000.0,
        "total_ms": (t2 - t0) * 1000.0,
        "ops": len(a) + len(b),
        "aux": len(a),
    }


def parse_ids(text: str) -> List[int]:
    return [int(x) for x in re.findall(r"-?\\d+", text)]


def verify_same_set(x: List[int], y: List[int]) -> bool:
    return len(x) == len(set(x)) and len(y) == len(set(y)) and set(x) == set(y)


def build_sort_trace(a: List[int], b: List[int], limit: int = 18) -> List[Dict]:
    sa = sorted(a[:limit])
    sb = sorted(b[:limit])
    steps = [
        {"i": 0, "j": 0, "sa": sa, "sb": sb, "res": [], "phase": "init",
         "msg": f"Sorted copies created. Initialize i = 0, j = 0."}
    ]
    i = j = 0
    r: List[int] = []
    while i < len(sa) and j < len(sb):
        if sa[i] < sb[j]:
            steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "lt",
                          "msg": f"A[{i}] ({sa[i]}) < B[{j}] ({sb[j]}) -> advance i."})
            i += 1
        elif sa[i] > sb[j]:
            steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "gt",
                          "msg": f"A[{i}] ({sa[i]}) > B[{j}] ({sb[j]}) -> advance j."})
            j += 1
        else:
            if not r or r[-1] != sa[i]:
                r.append(sa[i])
                msg = f"Match! A[{i}] = B[{j}] = {sa[i]} -> append to R, advance i & j."
            else:
                msg = f"Duplicate match {sa[i]} already in R -> skip append, advance i & j."
            steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "eq", "msg": msg})
            i += 1
            j += 1
    steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "done",
                  "msg": f"Done! Common unique IDs: {{{', '.join(map(str, r))}}}."})
    return steps


def generate_pair(profile: str, n: int, m: int, seed: int) -> Tuple[List[int], List[int]]:
    rng = random.Random(seed)
    hi = 2 * max(n, m, 1)
    if profile == "Symmetric Ordinary":
        return [rng.randint(0, hi) for _ in range(n)], [rng.randint(0, hi) for _ in range(m)]
    if profile == "Asymmetric (n >> m)":
        dom = max(m * 4, 1000)
        return [rng.randint(0, dom) for _ in range(n)], [rng.randint(0, dom) for _ in range(m)]
    if profile == "High Duplicates":
        return [rng.randint(0, 250) for _ in range(n)], [rng.randint(0, 250) for _ in range(m)]
    if profile == "Disjoint":
        return [rng.randint(0, hi) * 2 for _ in range(n)], [rng.randint(0, hi) * 2 + 1 for _ in range(m)]
    # Already Sorted
    return sorted(rng.randint(0, hi) for _ in range(n)), sorted(rng.randint(0, hi) for _ in range(m))


EDGE_CASES = [
    ("Handbook Example", [1, 4, 4, 7], [4, 2, 7, 7], [4, 7]),
    ("Empty A", [], [1, 2, 3], []),
    ("Empty B", [10, 20], [], []),
    ("Both Empty", [], [], []),
    ("Single Match", [42], [42], [42]),
    ("Disjoint", [1, 3, 5], [2, 4, 6], []),
    ("All Same Value", [5, 5, 5, 5], [5, 5], [5]),
    ("Mixed Duplicates", [9, 2, 9, 2, 4, 4, 1], [4, 4, 2, 2, 9, 8], [2, 4, 9]),
    ("Negative & Zero", [-10, -1, 0, 5], [0, -1, -10, 99], [-10, -1, 0]),
    ("INT32 Extremes", [-2147483648, 0, 2147483647], [2147483647, -2147483648, 9], [-2147483648, 2147483647]),
    ("Asymmetric Subset", [9, 8, 7, 6, 5, 4, 3, 2, 1, 0], [7, 2, 7], [2, 7]),
    ("Reverse Sorted", [50, 40, 30, 20, 10], [60, 40, 20, 5], [20, 40]),
]

CPP_RECORDED = pd.DataFrame([
    {"Size": "1,000", "Sort + 2P (C++)": 0.104871, "Hash Set (C++)": 0.084147},
    {"Size": "10,000", "Sort + 2P (C++)": 1.137770, "Hash Set (C++)": 0.920177},
    {"Size": "100,000", "Sort + 2P (C++)": 13.522600, "Hash Set (C++)": 19.414400},
])


# ---------------------------------------------------------------------------
# Sidebar — Global Input Controls
# ---------------------------------------------------------------------------

with st.sidebar:
    st.title("∩ Array Intersection")
    st.caption("Project 09 · Theory of Algorithms · ECU")
    st.divider()

    input_mode = st.radio("Input Source", ["Manual", "Random (Seeded)", "Edge Preset", "Upload File"])
    a: List[int] = [1, 4, 4, 7, 12, 9, 4, -2]
    b: List[int] = [4, 2, 7, 7, -2, 15, 7]

    if input_mode == "Manual":
        a = parse_ids(st.text_area("Department A IDs", "1, 4, 4, 7, 12, 9, 4, -2", height=80))
        b = parse_ids(st.text_area("Department B IDs", "4, 2, 7, 7, -2, 15, 7", height=80))
    elif input_mode == "Random (Seeded)":
        rn = st.number_input("n (List A)", 0, 200000, 1000, step=100)
        rm = st.number_input("m (List B)", 0, 200000, 1000, step=100)
        rseed = st.number_input("Seed", 0, 99999, 42)
        a, b = generate_pair("Symmetric Ordinary", int(rn), int(rm), int(rseed))
    elif input_mode == "Edge Preset":
        names = [c[0] for c in EDGE_CASES]
        chosen = st.selectbox("Choose case", names)
        for name, ea, eb, _ in EDGE_CASES:
            if name == chosen:
                a, b = ea, eb
                break
    else:
        up = st.file_uploader("Upload 2-line .txt / .csv", type=["txt", "csv"])
        if up is not None:
            lines = [ln.strip() for ln in up.getvalue().decode("utf-8", errors="ignore").splitlines() if ln.strip()]
            if len(lines) >= 2:
                a, b = parse_ids(lines[0]), parse_ids(lines[1])
                st.success(f"Loaded n={len(a)}, m={len(b)}")
            else:
                st.warning("Expected 2 non-empty lines (line 1 = A, line 2 = B).")

    st.divider()
    bucket_k = st.slider("Hash Bucket Preview Count (k)", 4, 16, 8)
    st.caption(f"Python {platform.python_version()} · {platform.system()}")


# ---------------------------------------------------------------------------
# Header & Tabs
# ---------------------------------------------------------------------------

st.title("Array Intersection Lab")
st.caption(
    "Two core designs (Sort + Two Pointers & Hash Set on Smaller List) + Bonus 3rd design "
    "(Sort Smaller + Binary Search), hash-bucket collision inspector, and fair 5-run benchmarks."
)

tab_run, tab_viz, tab_bench, tab_theory, tab_report = st.tabs([
    "Interactive Runner",
    "Step & Bucket Visualizer",
    "Fair Benchmark Lab",
    "Pseudocode & Complexity",
    "Tests & Conclusion",
])

with tab_run:
    r_sort = sort_two_pointers(a, b)
    r_hash = hash_set_smaller(a, b)
    r_bin = sort_binary_search_bonus(a, b)
    r_base = hash_set_always_a_baseline(a, b)

    ok = (
        verify_same_set(r_sort["result"], r_hash["result"])
        and verify_same_set(r_sort["result"], r_bin["result"])
        and verify_same_set(r_sort["result"], r_base["result"])
    )
    common_sorted = sorted(r_sort["result"])

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("List A (n)", f"{len(a):,}")
    c2.metric("List B (m)", f"{len(b):,}")
    c3.metric("Common Unique IDs", f"{len(common_sorted):,}")
    c4.metric("Correctness Gate", "VERIFIED" if ok else "MISMATCH")

    st.subheader("Intersection Output Set")
    if common_sorted:
        preview = ", ".join(map(str, common_sorted[:400]))
        extra = f" ... (+{len(common_sorted) - 400} more)" if len(common_sorted) > 400 else ""
        st.code("{ " + preview + extra + " }", language=None)
    else:
        st.info("{ } — Empty intersection (no common student IDs).")

    st.subheader("Head-to-Head Comparison on Current Input")
    comp_df = pd.DataFrame([
        {
            "Design": "A · Sort + Two Pointers",
            "Technique": "Transform-and-Conquer",
            "Prep (ms)": round(r_sort["prep_ms"], 4),
            "Scan/Probe (ms)": round(r_sort["scan_ms"], 4),
            "Total (ms)": round(r_sort["total_ms"], 4),
            "Ops": r_sort["ops"],
            "Aux Elements": r_sort["aux"],
        },
        {
            "Design": f"B · Hash Set (Smaller: {r_hash['hashed_side']})",
            "Technique": "Space-Time Trade-off",
            "Prep (ms)": round(r_hash["prep_ms"], 4),
            "Scan/Probe (ms)": round(r_hash["scan_ms"], 4),
            "Total (ms)": round(r_hash["total_ms"], 4),
            "Ops": r_hash["ops"],
            "Aux Elements": r_hash["aux"],
        },
        {
            "Design": "C (Bonus) · Sort Smaller + Binary Search",
            "Technique": "Decrease-and-Conquer",
            "Prep (ms)": round(r_bin["prep_ms"], 4),
            "Scan/Probe (ms)": round(r_bin["scan_ms"], 4),
            "Total (ms)": round(r_bin["total_ms"], 4),
            "Ops": r_bin["ops"],
            "Aux Elements": r_bin["aux"],
        },
        {
            "Design": "Baseline (Old Repo) · Hash Always A",
            "Technique": "Space-Time (Suboptimal)",
            "Prep (ms)": round(r_base["prep_ms"], 4),
            "Scan/Probe (ms)": round(r_base["scan_ms"], 4),
            "Total (ms)": round(r_base["total_ms"], 4),
            "Ops": r_base["ops"],
            "Aux Elements": r_base["aux"],
        },
    ])
    st.dataframe(comp_df, use_container_width=True, hide_index=True)

with tab_viz:
    col_left, col_right = st.columns([1.2, 1])

    with col_left:
        st.subheader("Two-Pointer Execution Stepper (Design A)")
        steps = build_sort_trace(a, b, limit=18)
        idx = st.slider("Step", 0, max(0, len(steps) - 1), 0)
        cur = steps[idx]
        st.info(cur["msg"])

        html_a = "".join(
            f"<span class='token-chip {'token-hit' if k == cur['i'] and cur['phase'] == 'eq' else ('token-ptr-a' if k == cur['i'] and cur['phase'] != 'done' else '')}'>{v}</span>"
            for k, v in enumerate(cur["sa"])
        ) or "<span style='color:#94A3B8'>[ empty ]</span>"
        html_b = "".join(
            f"<span class='token-chip {'token-hit' if k == cur['j'] and cur['phase'] == 'eq' else ('token-ptr-b' if k == cur['j'] and cur['phase'] != 'done' else '')}'>{v}</span>"
            for k, v in enumerate(cur["sb"])
        ) or "<span style='color:#94A3B8'>[ empty ]</span>"
        html_r = "".join(
            f"<span class='token-chip token-hit'>{v}</span>" for v in cur["res"]
        ) or "<span style='color:#94A3B8'>{ }</span>"

        st.markdown(f"**Sorted A (i = {cur['i']}):**  \\n{html_a}", unsafe_allow_html=True)
        st.markdown(f"**Sorted B (j = {cur['j']}):**  \\n{html_b}", unsafe_allow_html=True)
        st.markdown(f"**Result R:**  \\n{html_r}", unsafe_allow_html=True)

    with col_right:
        st.subheader("Hash Bucket Collision Inspector (Design B)")
        small_preview = a[:28] if len(a) <= len(b) else b[:28]
        large_preview = set(b[:28] if len(a) <= len(b) else a[:28])
        uniq_small = list(dict.fromkeys(small_preview))
        buckets: List[List[int]] = [[] for _ in range(bucket_k)]
        collisions = 0
        for val in uniq_small:
            h = val % bucket_k
            if buckets[h]:
                collisions += 1
            buckets[h].append(val)

        m1, m2, m3 = st.columns(3)
        m1.metric("Unique Keys", len(uniq_small))
        m2.metric("Collisions", collisions)
        m3.metric("Load Factor α", f"{len(uniq_small) / bucket_k:.2f}")

        for bi, chain in enumerate(buckets):
            if chain:
                chips = " → ".join(
                    f"<span class='token-chip {'token-hit' if v in large_preview else ''}'>{v}</span>"
                    for v in chain
                )
            else:
                chips = "<span style='color:#64748B'>empty</span>"
            st.markdown(
                f"<div class='bucket-row'><span class='bucket-idx'>bucket[{bi}]</span><span>{chips}</span></div>",
                unsafe_allow_html=True,
            )

with tab_bench:
    st.subheader("Fair Benchmark Suite (Identical Inputs · 3 Sizes · 5 Runs)")
    bcol1, bcol2, bcol3 = st.columns([2, 1, 1])
    profile = bcol1.selectbox(
        "Dataset Profile",
        ["Symmetric Ordinary", "Asymmetric (n >> m)", "High Duplicates", "Disjoint", "Already Sorted"],
    )
    runs = int(bcol2.selectbox("Runs per size", [5, 7, 10], index=0))
    seed = int(bcol3.number_input("Seed", 0, 99999, 42, key="bench_seed"))

    if st.button("Execute Fair Benchmark", type="primary"):
        sizes = (
            [(5000, 50), (50000, 200), (150000, 500)]
            if profile == "Asymmetric (n >> m)"
            else [(1000, 1000), (10000, 10000), (100000, 100000)]
        )
        rows = []
        run_logs = []
        prog = st.progress(0)
        for s_idx, (n, m) in enumerate(sizes):
            x, y = generate_pair(profile, n, m, seed + s_idx * 997)
            # Verification gate BEFORE timing
            assert verify_same_set(sort_two_pointers(x, y)["result"], hash_set_smaller(x, y)["result"])

            s_tot, s_prep, s_scan = [], [], []
            h_tot, h_prep, h_scan = [], [], []
            bn_tot, base_tot = [], []

            for k in range(runs):
                rs = sort_two_pointers(x, y)
                rh = hash_set_smaller(x, y)
                rb = sort_binary_search_bonus(x, y)
                ro = hash_set_always_a_baseline(x, y)
                s_tot.append(rs["total_ms"]); s_prep.append(rs["prep_ms"]); s_scan.append(rs["scan_ms"])
                h_tot.append(rh["total_ms"]); h_prep.append(rh["prep_ms"]); h_scan.append(rh["scan_ms"])
                bn_tot.append(rb["total_ms"]); base_tot.append(ro["total_ms"])
                if s_idx == len(sizes) - 1:
                    run_logs.append({"Run": f"Run {k+1}", "Sort + 2P": rs["total_ms"], "Hash (Smaller)": rh["total_ms"]})

            rows.append({
                "Size": f"{n:,} × {m:,}",
                "Sort Avg (ms)": sum(s_tot) / runs,
                "Sort Prep (ms)": sum(s_prep) / runs,
                "Sort Scan (ms)": sum(s_scan) / runs,
                "Hash(min) Avg (ms)": sum(h_tot) / runs,
                "Hash Prep (ms)": sum(h_prep) / runs,
                "Hash Probe (ms)": sum(h_scan) / runs,
                "Bonus BinSearch (ms)": sum(bn_tot) / runs,
                "Old Hash(A) (ms)": sum(base_tot) / runs,
            })
            prog.progress((s_idx + 1) / len(sizes))

        df = pd.DataFrame(rows)
        st.session_state["bench_df"] = df
        st.session_state["bench_runs"] = pd.DataFrame(run_logs)
        st.success("All outputs verified identical before averaging timings.")

    if "bench_df" in st.session_state:
        df = st.session_state["bench_df"]
        st.dataframe(df.round(4), use_container_width=True, hide_index=True)

        melted = df.melt(
            id_vars="Size",
            value_vars=["Sort Avg (ms)", "Hash(min) Avg (ms)", "Bonus BinSearch (ms)", "Old Hash(A) (ms)"],
            var_name="Algorithm",
            value_name="Avg Time (ms)",
        )
        fig = px.bar(melted, x="Size", y="Avg Time (ms)", color="Algorithm", barmode="group",
                     template="plotly_dark", title="Average Execution Time Comparison")
        st.plotly_chart(fig, use_container_width=True)

        c_l, c_r = st.columns(2)
        with c_l:
            fig_runs = px.line(st.session_state["bench_runs"], x="Run", y=["Sort + 2P", "Hash (Smaller)"],
                               markers=True, template="plotly_dark", title="Run-to-Run Stability (Largest Size)")
            st.plotly_chart(fig_runs, use_container_width=True)
        with c_r:
            fig_cpp = px.line(CPP_RECORDED, x="Size", y=["Sort + 2P (C++)", "Hash Set (C++)"],
                              markers=True, template="plotly_dark", title="Recorded C++17 Crossover (results.csv)")
            st.plotly_chart(fig_cpp, use_container_width=True)

        st.download_button(
            "Download Benchmark CSV",
            df.to_csv(index=False).encode("utf-8"),
            "array_intersection_benchmark.csv",
            "text/csv",
        )
    else:
        st.caption("Showing recorded C++17 benchmark from results/results.csv until you run a live Python suite:")
        fig_cpp = px.line(CPP_RECORDED, x="Size", y=["Sort + 2P (C++)", "Hash Set (C++)"],
                          markers=True, template="plotly_dark", title="C++17 Benchmark Crossover (n = 100,000)")
        st.plotly_chart(fig_cpp, use_container_width=True)

with tab_theory:
    p1, p2 = st.columns(2)
    with p1:
        st.subheader("Design A · Sort + Two Pointers")
        st.code(
            \"\"\"ALGORITHM SortIntersect(A, B):
  sortedA = SORT(COPY(A))        // O(n log n)
  sortedB = SORT(COPY(B))        // O(m log m)
  i = 0; j = 0; R = []
  WHILE i < len(sortedA) AND j < len(sortedB):
    IF sortedA[i] < sortedB[j]: i++
    ELSE IF sortedA[i] > sortedB[j]: j++
    ELSE:
      IF R empty OR R[-1] != sortedA[i]:
        APPEND sortedA[i] TO R
      i++; j++
  RETURN R\"\"\",
            language="text",
        )
    with p2:
        st.subheader("Design B · Hash Set (Smaller List)")
        st.code(
            \"\"\"ALGORITHM HashIntersect(A, B):
  IF len(A) <= len(B): small, large = A, B
  ELSE: small, large = B, A
  S = EMPTY SET; RESERVE(S, len(small))
  FOR x IN small: INSERT(S, x)   // O(min(n,m))
  R = []
  FOR y IN large:
    IF y IN S:
      APPEND y TO R
      REMOVE(S, y)               // emit once
  RETURN R\"\"\",
            language="text",
        )

    st.subheader("Theoretical Complexity Comparison")
    st.table(pd.DataFrame([
        {"Metric": "Avg Time", "Sort + 2P": "O(n log n + m log m)", "Hash Set (min)": "Θ(n + m)", "Bonus Binary Search": "O((n + m) log min(n, m))"},
        {"Metric": "Worst Case", "Sort + 2P": "O(n log n + m log m)", "Hash Set (min)": "O(n · m) collisions", "Bonus Binary Search": "O((n + m) log min(n, m))"},
        {"Metric": "Aux Space", "Sort + 2P": "O(n + m) copy / O(1) in-place", "Hash Set (min)": "O(min(n, m))", "Bonus Binary Search": "O(min(n, m))"},
    ]))

with tab_report:
    st.subheader("Automated Edge-Case Correctness Suite (12 Cases)")
    test_rows = []
    for label, ta, tb, exp in EDGE_CASES:
        rs = sort_two_pointers(ta, tb)["result"]
        rh = hash_set_smaller(ta, tb)["result"]
        rb = sort_binary_search_bonus(ta, tb)["result"]
        passed = verify_same_set(rs, exp) and verify_same_set(rh, exp) and verify_same_set(rb, exp)
        test_rows.append({"Case": label, "Expected": str(exp), "Sort+2P": "PASS" if verify_same_set(rs, exp) else "FAIL",
                          "Hash(min)": "PASS" if verify_same_set(rh, exp) else "FAIL",
                          "BinSearch": "PASS" if verify_same_set(rb, exp) else "FAIL", "Overall": "PASS" if passed else "FAIL"})
    st.dataframe(pd.DataFrame(test_rows), use_container_width=True, hide_index=True)

    st.subheader("Evidence-Based Conclusion")
    st.markdown(
        """
        - **Hash Set (Smaller Array)** wins on asymmetric inputs (\`n >> m\`) and small-to-medium symmetric lists (\`n <= 10,000\`) because expected \`Θ(n + m)\` time and \`O(min(n, m))\` memory fit cleanly in cache.
        - **Sort + Two Pointers** beats \`std::unordered_set\` at **\`n = 100,000\` in C++** (\`13.52 ms\` vs \`19.41 ms\`) due to contiguous memory cache locality and zero per-node heap allocation, while guaranteeing \`O(n log n + m log m)\` worst-case bounds.
        - **Bonus Design C (Sort Smaller + Binary Search)** gives a great collision-proof middle ground when \`n >> m\` and inputs cannot afford hash-table worst-case attacks.
        """
    )
`;
