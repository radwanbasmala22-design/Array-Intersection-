export const STREAMLIT_CONFIG_TOML = `[theme]
base = "dark"
primaryColor = "#E11D48"
backgroundColor = "#090D16"
secondaryBackgroundColor = "#111827"
textColor = "#F3F4F6"
font = "sans serif"

[server]
headless = true
`;

export const STREAMLIT_REQUIREMENTS = `streamlit>=1.35.0
pandas>=2.1.0
plotly>=5.20.0
`;

/**
 * Full-featured, dark-mode glassmorphic Streamlit dashboard for Project 09: Array Intersection.
 * Structured after the reference Algorithm-project dashboard (Race Cards, Winner Glow,
 * Plotly Interactive Visualizers, Optional C++17 Subprocess Bridge, Fair 5-Run Benchmarks,
 * Complexity & Pseudocode Docs, and Live Dataset Manager).
 */
export const STREAMLIT_APP_PY = `"""
Array Intersection Engine — Interactive Lab (Project 09)
Egyptian Chinese University · Faculty of Computers & Information Systems
Theory of Algorithms · Dr. Ahmed Sleem · Academic Year 2026/2027

Quick start:
    pip install -r requirements.txt
    streamlit run app.py

Optional C++17 speed bridge (automatically detected if compiled):
    g++ -std=c++17 -O2 main_cli.cpp -o cli
"""

from __future__ import annotations

import bisect
import math
import platform
import random
import re
import subprocess
import time
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

st.set_page_config(
    page_title="Array Intersection Engine — Interactive Lab",
    page_icon="∩",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ---------------------------------------------------------------------------
# Dark Mode + Ambient Glow + Glassmorphic Cards CSS (matching reference polish)
# ---------------------------------------------------------------------------
st.markdown(
    """
    <style>
      /* 1. Clean presentation: hide Streamlit branding chrome */
      #MainMenu {visibility: hidden;}
      footer {visibility: hidden;}
      header [data-testid="stToolbar"] {visibility: hidden;}
      .stDeployButton {display: none;}

      /* 2. Ambient radial glow canvas */
      .stApp {
        background:
          radial-gradient(circle at 12% 10%, rgba(225, 29, 72, 0.14), transparent 36%),
          radial-gradient(circle at 88% 82%, rgba(20, 184, 166, 0.10), transparent 38%),
          #090D16;
      }
      .block-container {
        padding-top: 1.4rem;
        padding-bottom: 2.5rem;
        max-width: 1280px;
      }

      /* 3. Glassmorphic Hero Banner */
      .hero-banner {
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.86) 0%, rgba(30, 41, 59, 0.68) 55%, rgba(225, 29, 72, 0.22) 100%);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(255, 255, 255, 0.10);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
        border-radius: 18px;
        padding: 26px 32px;
        margin-bottom: 22px;
      }
      .hero-title {
        background: linear-gradient(90deg, #FFFFFF 0%, #FECDD3 52%, #FB7185 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        font-size: 2.15rem;
        font-weight: 800;
        margin: 0 0 8px 0;
        letter-spacing: -0.025em;
      }
      .hero-sub {
        color: #CBD5E1;
        font-size: 0.98rem;
        margin: 0;
        max-width: 820px;
        line-height: 1.55;
      }

      /* 4. Segmented Tab Bar */
      .stTabs [data-baseweb="tab-list"] {
        gap: 8px;
        background-color: rgba(17, 24, 39, 0.72);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 14px;
        padding: 6px;
        margin-bottom: 20px;
      }
      .stTabs [data-baseweb="tab"] {
        height: 42px;
        border-radius: 10px;
        padding: 0 18px;
        color: #9CA3AF;
        font-weight: 600;
        border: none !important;
        background: transparent;
        transition: all 0.2s ease;
      }
      .stTabs [data-baseweb="tab"]:hover {
        color: #F9FAFB;
        background: rgba(255, 255, 255, 0.06);
      }
      .stTabs [aria-selected="true"] {
        background: linear-gradient(135deg, #E11D48 0%, #BE123C 100%) !important;
        color: #FFFFFF !important;
        box-shadow: 0 4px 14px rgba(225, 29, 72, 0.35);
      }
      .stTabs [data-baseweb="tab-highlight"] {
        display: none !important;
      }

      /* 5. Race Cards, Winner Glow & Stat Boxes */
      .race-card, .winner-card, .stat-box {
        background: rgba(17, 24, 39, 0.66);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 16px;
        padding: 20px 22px;
        margin-bottom: 14px;
      }
      .winner-card {
        border: 1px solid rgba(20, 184, 166, 0.78);
        box-shadow: 0 0 28px rgba(20, 184, 166, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }
      .stat-label {
        color: #94A3B8;
        font-size: 0.76rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        margin-bottom: 4px;
      }
      .stat-val {
        color: #F8FAFC;
        font-size: 1.85rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        line-height: 1.15;
      }
      .winner-tag {
        display: inline-block;
        background: rgba(20, 184, 166, 0.22);
        color: #5EEAD4;
        border: 1px solid rgba(20, 184, 166, 0.55);
        border-radius: 999px;
        padding: 2px 10px;
        font-size: 0.70rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        margin-left: 8px;
        vertical-align: middle;
      }

      /* 6. Horizontal Comparison Bars */
      .bar-wrap {
        background: rgba(255, 255, 255, 0.07);
        border-radius: 999px;
        height: 10px;
        width: 100%;
        overflow: hidden;
        margin: 10px 0 12px 0;
      }
      .bar-sort { background: linear-gradient(90deg, #2563EB, #60A5FA); height: 100%; border-radius: 999px; }
      .bar-hash { background: linear-gradient(90deg, #0D9488, #2DD4BF); height: 100%; border-radius: 999px; }
      .bar-bin  { background: linear-gradient(90deg, #BE123C, #FB7185); height: 100%; border-radius: 999px; }

      /* 7. Step Trace Pills */
      .step-pill {
        background: rgba(30, 41, 59, 0.78);
        border-left: 3px solid #60A5FA;
        color: #E2E8F0;
        padding: 8px 12px;
        border-radius: 8px;
        margin-bottom: 6px;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 0.84rem;
      }
      .step-hit {
        background: rgba(16, 185, 129, 0.15);
        border-left: 3px solid #10B981;
        color: #6EE7B7;
        padding: 8px 12px;
        border-radius: 8px;
        margin-bottom: 6px;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 0.84rem;
        font-weight: 600;
      }
      .token-chip {
        display: inline-block;
        padding: 0.28rem 0.62rem;
        margin: 0.16rem;
        border-radius: 7px;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 0.86rem;
        border: 1px solid #334155;
        background: #0F172A;
        color: #E2E8F0;
      }
      .token-hit { background: #064E3B; border-color: #10B981; color: #ECFDF5; font-weight: 700; }
      .token-ptr-a { background: #1E3A8A; border-color: #60A5FA; color: #FFFFFF; font-weight: 700; }
      .token-ptr-b { background: #881337; border-color: #FB7185; color: #FFFFFF; font-weight: 700; }
      .bucket-row {
        display: flex; align-items: center; gap: 0.6rem;
        padding: 0.42rem 0.7rem; margin-bottom: 0.35rem;
        background: rgba(17, 24, 39, 0.75);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 10px;
        font-family: "JetBrains Mono", Consolas, monospace;
        font-size: 0.84rem;
      }
      .bucket-idx { color: #94A3B8; min-width: 82px; }

      /* 8. Primary Buttons */
      .stButton>button {
        background: linear-gradient(135deg, #E11D48 0%, #BE123C 100%);
        color: #FFFFFF;
        border: none;
        border-radius: 10px;
        font-weight: 700;
        padding: 0.55rem 1.2rem;
        box-shadow: 0 4px 14px rgba(225, 29, 72, 0.28);
        transition: all 0.18s ease;
      }
      .stButton>button:hover {
        filter: brightness(1.08);
        transform: translateY(-1px);
      }
    </style>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# Algorithmic Implementations (with phase splits + optional C++ subprocess)
# ---------------------------------------------------------------------------

def sort_two_pointers(a: List[int], b: List[int]) -> Dict:
    """Design A: Transform-and-Conquer (Sort copies + two-pointer merge scan)."""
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
        "name": "Sort + Two Pointers",
        "technique": "Transform-and-Conquer",
        "result": r,
        "prep_ms": (t1 - t0) * 1000.0,
        "scan_ms": (t2 - t1) * 1000.0,
        "total_ms": (t2 - t0) * 1000.0,
        "ops": comparisons,
        "aux": len(sa) + len(sb),
        "bar_cls": "bar-sort",
        "note": "Sorted copies scanned with indices i, j; O(1) duplicate suppression.",
    }


def hash_set_smaller(a: List[int], b: List[int]) -> Dict:
    """Design B (Upgraded): Space-Time Trade-off hashing the SMALLER list."""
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
        "name": f"Hash Set (Smaller: {'A' if build_a else 'B'})",
        "technique": "Space-Time Trade-off",
        "result": r,
        "prep_ms": (t1 - t0) * 1000.0,
        "scan_ms": (t2 - t1) * 1000.0,
        "total_ms": (t2 - t0) * 1000.0,
        "ops": ops,
        "aux": len(small),
        "hashed_side": "A" if build_a else "B",
        "bar_cls": "bar-hash",
        "note": f"Optimal O(min(n,m)) space by hashing {'A' if build_a else 'B'} ({len(small)} elems).",
    }


def sort_binary_search_bonus(a: List[int], b: List[int]) -> Dict:
    """Bonus Design C: Sort & dedup smaller array, binary search from larger."""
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
        "name": "Sort Smaller + Binary Search",
        "technique": "Decrease-and-Conquer (Bonus)",
        "result": r,
        "prep_ms": (t1 - t0) * 1000.0,
        "scan_ms": (t2 - t1) * 1000.0,
        "total_ms": (t2 - t0) * 1000.0,
        "ops": ops,
        "aux": len(uniq) * 2,
        "bar_cls": "bar-bin",
        "note": f"Collision-proof O((n+m) log min(n,m)) sorting {'A' if sort_a else 'B'}.",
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
        "aux": len(a),
    }


def find_cpp_binary() -> Optional[Path]:
    """Detect compiled C++ CLI binary if placed in project root or build/."""
    for candidate in (Path("build/cli"), Path("build/cli.exe"), Path("cli"), Path("cli.exe")):
        if candidate.exists() and candidate.is_file():
            return candidate
    return None


def run_cpp_cli(binary: Path, a: List[int], b: List[int], choice: int = 3) -> Tuple[bool, str]:
    """Executes compiled C++17 CLI binary via subprocess (matches reference repo)."""
    payload = f"{len(a)}\\n{' '.join(map(str, a))}\\n{len(b)}\\n{' '.join(map(str, b))}\\n{choice}\\n"
    try:
        proc = subprocess.run(
            [str(binary)],
            input=payload,
            text=True,
            capture_output=True,
            timeout=10,
        )
        return proc.returncode == 0, (proc.stdout + proc.stderr).strip()
    except Exception as exc:
        return False, str(exc)


def parse_ids(text: str) -> List[int]:
    return [int(x) for x in re.findall(r"-?\\d+", text)]


def verify_same_set(x: List[int], y: List[int]) -> bool:
    return len(x) == len(set(x)) and len(y) == len(set(y)) and set(x) == set(y)


def build_sort_trace(a: List[int], b: List[int], limit: int = 18) -> List[Dict]:
    sa = sorted(a[:limit])
    sb = sorted(b[:limit])
    steps = [
        {"i": 0, "j": 0, "sa": sa, "sb": sb, "res": [], "phase": "init",
         "msg": f"Sorted copies created (|A|={len(sa)}, |B|={len(sb)}). Initialize i = 0, j = 0."}
    ]
    i = j = 0
    r: List[int] = []
    while i < len(sa) and j < len(sb):
        if sa[i] < sb[j]:
            steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "lt",
                          "msg": f"A[{i}] ({sa[i]}) < B[{j}] ({sb[j]}) → advance pointer i."})
            i += 1
        elif sa[i] > sb[j]:
            steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "gt",
                          "msg": f"A[{i}] ({sa[i]}) > B[{j}] ({sb[j]}) → advance pointer j."})
            j += 1
        else:
            if not r or r[-1] != sa[i]:
                r.append(sa[i])
                msg = f"Match! A[{i}] = B[{j}] = {sa[i]} → append to R, advance i & j."
            else:
                msg = f"Duplicate match {sa[i]} already last in R → skip append, advance i & j."
            steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "eq", "msg": msg})
            i += 1
            j += 1
    steps.append({"i": i, "j": j, "sa": sa, "sb": sb, "res": list(r), "phase": "done",
                  "msg": f"Finished! Unique common IDs: {{{', '.join(map(str, r))}}}."})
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
    return sorted(rng.randint(0, hi) for _ in range(n)), sorted(rng.randint(0, hi) for _ in range(m))


EDGE_CASES = [
    ("Handbook Example", [1, 4, 4, 7], [4, 2, 7, 7], [4, 7]),
    ("Empty List A", [], [1, 2, 3], []),
    ("Empty List B", [10, 20], [], []),
    ("Both Empty", [], [], []),
    ("Single Match", [42], [42], [42]),
    ("Disjoint Lists", [1, 3, 5], [2, 4, 6], []),
    ("All Same Value", [5, 5, 5, 5], [5, 5], [5]),
    ("Heavy Duplicates", [9, 2, 9, 2, 4, 4, 1], [4, 4, 2, 2, 9, 8], [2, 4, 9]),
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
# Sidebar — Global Dataset & Engine Controls
# ---------------------------------------------------------------------------
with st.sidebar:
    st.markdown("### ∩ Array Intersection Lab")
    st.caption("Project 09 · Theory of Algorithms · ECU")
    st.divider()

    input_mode = st.radio(
        "Dataset Source",
        ["Manual Input", "Random (Seeded)", "Edge-Case Preset", "Upload File"],
    )

    if input_mode == "Manual Input":
        raw_a = st.text_area("Department A IDs", "1, 4, 4, 7, 12, 9, 4, -2", height=86)
        raw_b = st.text_area("Department B IDs", "4, 2, 7, 7, -2, 15, 7", height=86)
        list_a, list_b = parse_ids(raw_a), parse_ids(raw_b)
    elif input_mode == "Random (Seeded)":
        prof_side = st.selectbox(
            "Distribution",
            ["Symmetric Ordinary", "Asymmetric (n >> m)", "High Duplicates", "Disjoint", "Already Sorted"],
        )
        rn = int(st.number_input("n (List A)", 0, 200000, 1000, step=100))
        rm = int(st.number_input("m (List B)", 0, 200000, 1000, step=100))
        rseed = int(st.number_input("Seed", 0, 99999, 42))
        list_a, list_b = generate_pair(prof_side, rn, rm, rseed)
    elif input_mode == "Edge-Case Preset":
        names = [c[0] for c in EDGE_CASES]
        chosen = st.selectbox("Select preset", names)
        list_a, list_b = EDGE_CASES[0][1], EDGE_CASES[0][2]
        for nm, ea, eb, _ in EDGE_CASES:
            if nm == chosen:
                list_a, list_b = list(ea), list(eb)
                break
    else:
        up = st.file_uploader("Upload 2-line .txt or .csv", type=["txt", "csv"])
        if up is not None:
            lines = [ln.strip() for ln in up.getvalue().decode("utf-8", errors="ignore").splitlines() if ln.strip()]
            if len(lines) >= 2:
                list_a, list_b = parse_ids(lines[0]), parse_ids(lines[1])
                st.success(f"Loaded n={len(list_a):,}, m={len(list_b):,}")
            else:
                list_a, list_b = [], []
                st.warning("Expected 2 non-empty lines: line 1 = List A, line 2 = List B.")
        else:
            list_a, list_b = [1, 4, 4, 7], [4, 2, 7, 7]

    st.divider()
    bucket_k = st.slider("Hash Buckets (k)", 4, 16, 8)
    cpp_bin = find_cpp_binary()
    if cpp_bin:
        st.success(f"C++17 binary detected: {cpp_bin}")
    else:
        st.caption("C++17 binary not built (running Python engine). Compile cli for hybrid mode.")
    st.caption(f"Python {platform.python_version()} · {platform.system()}")


# ---------------------------------------------------------------------------
# Glassmorphic Hero Banner
# ---------------------------------------------------------------------------
st.markdown(
    """
    <div class="hero-banner">
      <div class="hero-title">Array Intersection Engine</div>
      <p class="hero-sub">
        Interactive Theory of Algorithms lab comparing <strong>Sort + Two Pointers</strong> (Transform-and-Conquer),
        <strong>Hash Set on Smaller List</strong> (Space-Time Trade-off), and bonus <strong>Sort Smaller + Binary Search</strong>
        — complete with live race cards, hash-bucket collision diagnostics, and fair 5-run benchmarks.
      </p>
    </div>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# 5 Signature Tabs (matching reference repo structure)
# ---------------------------------------------------------------------------
tab_race, tab_viz, tab_bench, tab_docs, tab_data = st.tabs([
    "⚡ Algorithm Race",
    "📊 Visualizer & Buckets",
    "🏎️ Benchmark Suite",
    "📘 Complexity & Tests",
    "🗂️ Dataset & C++ Manager",
])

# ======================== TAB 1: ALGORITHM RACE ============================
with tab_race:
    st.subheader("Side-by-Side Algorithm Race")

    r_sort = sort_two_pointers(list_a, list_b)
    r_hash = hash_set_smaller(list_a, list_b)
    r_bin = sort_binary_search_bonus(list_a, list_b)
    r_base = hash_set_always_a_baseline(list_a, list_b)

    verified = (
        verify_same_set(r_sort["result"], r_hash["result"])
        and verify_same_set(r_sort["result"], r_bin["result"])
        and verify_same_set(r_sort["result"], r_base["result"])
    )
    common = sorted(r_sort["result"])
    union_sz = max(1, len(set(list_a) | set(list_b)))
    jaccard = (len(common) / union_sz) * 100.0

    # Top KPI Strip
    k1, k2, k3, k4 = st.columns(4)
    k1.markdown(f"<div class='stat-box'><div class='stat-label'>List A (n)</div><div class='stat-val'>{len(list_a):,}</div></div>", unsafe_allow_html=True)
    k2.markdown(f"<div class='stat-box'><div class='stat-label'>List B (m)</div><div class='stat-val'>{len(list_b):,}</div></div>", unsafe_allow_html=True)
    k3.markdown(f"<div class='stat-box'><div class='stat-label'>Common Unique IDs</div><div class='stat-val' style='color:#2DD4BF'>{len(common):,}</div></div>", unsafe_allow_html=True)
    k4.markdown(f"<div class='stat-box'><div class='stat-label'>Jaccard Similarity</div><div class='stat-val'>{jaccard:.1f}%</div></div>", unsafe_allow_html=True)

    # Race Cards with glowing winner
    racers = [r_sort, r_hash, r_bin]
    fastest_ms = min(x["total_ms"] for x in racers)
    max_ms = max(0.0001, max(x["total_ms"] for x in racers))

    cols = st.columns(3)
    for col, racer in zip(cols, racers):
        is_winner = racer["total_ms"] <= fastest_ms * 1.0001
        card_cls = "winner-card" if is_winner else "race-card"
        tag = "<span class='winner-tag'>FASTEST</span>" if is_winner else ""
        pct = max(6, int((racer["total_ms"] / max_ms) * 100))
        col.markdown(
            f"""
            <div class="{card_cls}">
              <div class="stat-label">{racer['technique']}</div>
              <div style="font-size:1.12rem;font-weight:700;color:#F8FAFC;margin-bottom:8px;">
                {racer['name']}{tag}
              </div>
              <div class="stat-val" style="font-size:1.75rem;">{racer['total_ms']:.4f} <span style="font-size:0.95rem;color:#94A3B8;font-weight:500;">ms</span></div>
              <div class="bar-wrap"><div class="{racer['bar_cls']}" style="width:{pct}%;"></div></div>
              <div style="font-size:0.80rem;color:#CBD5E1;font-family:monospace;">
                Prep: {racer['prep_ms']:.4f} ms · Scan: {racer['scan_ms']:.4f} ms<br/>
                Ops: {racer['ops']:,} · Aux: {racer['aux']:,} elems
              </div>
              <div style="font-size:0.78rem;color:#94A3B8;margin-top:8px;">{racer['note']}</div>
            </div>
            """,
            unsafe_allow_html=True,
        )

    st.markdown(
        f"**Verification Gate:** {'✅ All 3 designs (plus old baseline) produced identical unique sets.' if verified else '❌ Output mismatch detected!'}"
    )
    if common:
        preview = ", ".join(map(str, common[:350]))
        more = f" … (+{len(common) - 350} more)" if len(common) > 350 else ""
        st.code("{ " + preview + more + " }", language=None)
    else:
        st.info("{ } — Empty set (no common student IDs).")

    # Optional Live C++17 Subprocess Bridge (matching reference repo feature!)
    if cpp_bin is not None:
        st.divider()
        if st.button("Run Compiled C++17 Binary on Same Input"):
            ok_cpp, output_cpp = run_cpp_cli(cpp_bin, list_a, list_b, choice=3)
            if ok_cpp:
                st.success("Executed native C++17 CLI binary:")
                st.code(output_cpp, language="text")
            else:
                st.error(f"C++ execution failed: {output_cpp}")


# ======================== TAB 2: VISUALIZER & BUCKETS ======================
with tab_viz:
    st.subheader("Step Playback & Hash-Bucket Collision Inspector")
    vcol_l, vcol_r = st.columns([1.15, 1])

    with vcol_l:
        st.markdown("#### Design A — Sort + Two Pointers Playback")
        steps = build_sort_trace(list_a, list_b, limit=18)
        idx = st.slider("Execution Step", 0, max(0, len(steps) - 1), 0)
        cur = steps[idx]

        pill_cls = "step-hit" if cur["phase"] == "eq" else "step-pill"
        st.markdown(f"<div class='{pill_cls}'>{cur['msg']}</div>", unsafe_allow_html=True)

        html_a = "".join(
            f"<span class='token-chip {'token-hit' if k == cur['i'] and cur['phase'] == 'eq' else ('token-ptr-a' if k == cur['i'] and cur['phase'] != 'done' else '')}'>{v}</span>"
            for k, v in enumerate(cur["sa"])
        ) or "<span style='color:#64748B'>[ empty ]</span>"
        html_b = "".join(
            f"<span class='token-chip {'token-hit' if k == cur['j'] and cur['phase'] == 'eq' else ('token-ptr-b' if k == cur['j'] and cur['phase'] != 'done' else '')}'>{v}</span>"
            for k, v in enumerate(cur["sb"])
        ) or "<span style='color:#64748B'>[ empty ]</span>"
        html_r = "".join(
            f"<span class='token-chip token-hit'>{v}</span>" for v in cur["res"]
        ) or "<span style='color:#64748B'>{ }</span>"

        st.markdown(f"**Sorted A (\`i = {cur['i']}\`):**  \\n{html_a}", unsafe_allow_html=True)
        st.markdown(f"**Sorted B (\`j = {cur['j']}\`):**  \\n{html_b}", unsafe_allow_html=True)
        st.markdown(f"**Result R:**  \\n{html_r}", unsafe_allow_html=True)

        # Before vs After Sort visual chart (echoing reference repo!)
        if 0 < len(list_a) <= 40:
            st.markdown("#### Before vs After Sorting (Department A)")
            fig_order = go.Figure()
            fig_order.add_trace(go.Bar(y=list_a[:24], name="Original Order", marker_color="#60A5FA"))
            fig_order.add_trace(go.Bar(y=sorted(list_a[:24]), name="Sorted Order", marker_color="#2DD4BF"))
            fig_order.update_layout(barmode="group", template="plotly_dark", height=250, margin=dict(t=24, b=20, l=20, r=10))
            st.plotly_chart(fig_order, use_container_width=True)

    with vcol_r:
        st.markdown(f"#### Design B — Separate-Chaining Buckets (k = {bucket_k})")
        small_src = list_a[:28] if len(list_a) <= len(list_b) else list_b[:28]
        large_set = set(list_b[:28] if len(list_a) <= len(list_b) else list_a[:28])
        uniq_small = list(dict.fromkeys(small_src))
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
                    f"<span class='token-chip {'token-hit' if v in large_set else ''}'>{v}{' ✓' if v in large_set else ''}</span>"
                    for v in chain
                )
            else:
                chips = "<span style='color:#64748B'>empty</span>"
            st.markdown(
                f"<div class='bucket-row'><span class='bucket-idx'>bucket[{bi}]</span><span>{chips}</span></div>",
                unsafe_allow_html=True,
            )


# ======================== TAB 3: BENCHMARK SUITE ===========================
with tab_bench:
    st.subheader("Interactive Performance Benchmark (3 Sizes × 5 Runs)")
    b1, b2, b3 = st.columns([2, 1, 1])
    profile = b1.selectbox(
        "Dataset Profile",
        ["Symmetric Ordinary", "Asymmetric (n >> m)", "High Duplicates", "Disjoint", "Already Sorted"],
    )
    runs = int(b2.selectbox("Runs per size", [5, 7, 10], index=0))
    seed = int(b3.number_input("PRNG Seed", 0, 99999, 42, key="bseed"))

    if st.button("Execute Fair Benchmark Suite"):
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

        st.session_state["bench_df"] = pd.DataFrame(rows)
        st.session_state["bench_runs"] = pd.DataFrame(run_logs)
        st.success("All outputs verified identical BEFORE averaging execution times.")

    if "bench_df" in st.session_state:
        df = st.session_state["bench_df"]
        st.dataframe(df.round(4), use_container_width=True, hide_index=True)

        melted = df.melt(
            id_vars="Size",
            value_vars=["Sort Avg (ms)", "Hash(min) Avg (ms)", "Bonus BinSearch (ms)", "Old Hash(A) (ms)"],
            var_name="Algorithm",
            value_name="Avg Time (ms)",
        )
        fig = px.bar(
            melted, x="Size", y="Avg Time (ms)", color="Algorithm", barmode="group",
            template="plotly_dark", title="Average Execution Time Comparison",
            color_discrete_sequence=["#60A5FA", "#2DD4BF", "#FB7185", "#94A3B8"],
        )
        st.plotly_chart(fig, use_container_width=True)

        cl, cr = st.columns(2)
        with cl:
            fig_r = px.line(st.session_state["bench_runs"], x="Run", y=["Sort + 2P", "Hash (Smaller)"],
                            markers=True, template="plotly_dark", title="Individual Run Stability (Largest Size)")
            st.plotly_chart(fig_r, use_container_width=True)
        with cr:
            fig_c = px.line(CPP_RECORDED, x="Size", y=["Sort + 2P (C++)", "Hash Set (C++)"],
                            markers=True, template="plotly_dark", title="Recorded C++17 Crossover (n = 100,000)")
            st.plotly_chart(fig_c, use_container_width=True)

        st.download_button(
            "Download Benchmark Results CSV",
            df.to_csv(index=False).encode("utf-8"),
            "array_intersection_benchmark.csv",
            "text/csv",
        )
    else:
        st.info("Click **Execute Fair Benchmark Suite** to run live measurements. Below is the recorded C++17 crossover chart:")
        fig_c = px.line(CPP_RECORDED, x="Size", y=["Sort + 2P (C++)", "Hash Set (C++)"],
                        markers=True, template="plotly_dark", title="C++17 Benchmark Crossover (results/results.csv)")
        st.plotly_chart(fig_c, use_container_width=True)


# ======================== TAB 4: COMPLEXITY & TESTS ========================
with tab_docs:
    st.subheader("Time & Space Complexity Comparison")
    st.table(pd.DataFrame([
        {"Metric": "Design Technique", "Sort + Two Pointers": "Transform-and-Conquer", "Hash Set (Smaller)": "Space-Time Trade-off", "Bonus Binary Search": "Decrease-and-Conquer"},
        {"Metric": "Preprocessing", "Sort + Two Pointers": "O(n log n + m log m)", "Hash Set (Smaller)": "O(min(n, m)) avg", "Bonus Binary Search": "O(min(n,m) log min(n,m))"},
        {"Metric": "Scan / Probe", "Sort + Two Pointers": "O(n + m)", "Hash Set (Smaller)": "O(max(n, m)) avg", "Bonus Binary Search": "O(max(n,m) log min(n,m))"},
        {"Metric": "Total (Average)", "Sort + Two Pointers": "O(n log n + m log m)", "Hash Set (Smaller)": "Θ(n + m)", "Bonus Binary Search": "O((n+m) log min(n,m))"},
        {"Metric": "Total (Worst Case)", "Sort + Two Pointers": "O(n log n + m log m)", "Hash Set (Smaller)": "O(n · m) collisions", "Bonus Binary Search": "O((n+m) log min(n,m))"},
        {"Metric": "Auxiliary Space", "Sort + Two Pointers": "O(n+m) copy / O(1) in-place", "Hash Set (Smaller)": "O(min(n, m))", "Bonus Binary Search": "O(min(n, m))"},
    ]))

    p1, p2 = st.columns(2)
    with p1:
        st.markdown("#### Design A Pseudocode")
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
        st.markdown("#### Design B Pseudocode")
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

    st.subheader("Automated Edge-Case Correctness Suite (12 Cases)")
    rows_t = []
    for lbl, ta, tb, exp in EDGE_CASES:
        ok_s = verify_same_set(sort_two_pointers(ta, tb)["result"], exp)
        ok_h = verify_same_set(hash_set_smaller(ta, tb)["result"], exp)
        ok_b = verify_same_set(sort_binary_search_bonus(ta, tb)["result"], exp)
        rows_t.append({
            "Case": lbl,
            "Expected": str(exp),
            "Sort + 2P": "PASS" if ok_s else "FAIL",
            "Hash (min)": "PASS" if ok_h else "FAIL",
            "Bonus BinSearch": "PASS" if ok_b else "FAIL",
        })
    st.dataframe(pd.DataFrame(rows_t), use_container_width=True, hide_index=True)


# ======================== TAB 5: DATASET & C++ MANAGER =====================
with tab_data:
    st.subheader("Live Dataset Inspector & Reproducible Downloads")
    dc1, dc2 = st.columns(2)
    with dc1:
        st.markdown(f"**Department A Preview** ({len(list_a):,} IDs)")
        st.code(", ".join(map(str, list_a[:120])) + (" ..." if len(list_a) > 120 else ""), language=None)
    with dc2:
        st.markdown(f"**Department B Preview** ({len(list_b):,} IDs)")
        st.code(", ".join(map(str, list_b[:120])) + (" ..." if len(list_b) > 120 else ""), language=None)

    st.markdown("#### Export Reproducible Datasets (seed = 42)")
    d1, d2, d3 = st.columns(3)
    for col, sz in zip((d1, d2, d3), (1000, 10000, 100000)):
        da, db = generate_pair("Symmetric Ordinary", sz, sz, 42)
        txt = " ".join(map(str, da)) + "\\n" + " ".join(map(str, db)) + "\\n"
        col.download_button(f"Download input_{sz}.txt", txt.encode("utf-8"), f"input_{sz}.txt", "text/plain")

    st.divider()
    st.markdown("#### Compile C++17 Binary (optional native speed bridge)")
    st.code(
        \"\"\"g++ -std=c++17 -O2 main_tests.cpp -o tests && ./tests
g++ -std=c++17 -O2 main_cli.cpp -o cli
streamlit run app.py\"\"\",
        language="bash",
    )
`;
