import io
from datetime import date

import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from services import (
    ai_readiness,
    cluster_analysis,
    correlation,
    descriptive,
    factor_analysis,
    hypothesis_testing,
    likert_analysis,
    regression,
    text_analysis,
)


def _heading(text: str, styles) -> Paragraph:
    return Paragraph(text, styles["Heading1"])


def _sub(text: str, styles) -> Paragraph:
    return Paragraph(text, styles["Heading2"])


def _body(text: str, styles) -> Paragraph:
    return Paragraph(text, styles["BodyText"])


def _kv_table(data: list[tuple], col_widths=None) -> Table:
    t = Table(data, colWidths=col_widths or [7 * cm, 9 * cm])
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.lightgrey),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    return t


def generate_pdf_report(df: pd.DataFrame) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name="CenteredTitle", parent=styles["Title"], alignment=1))
    story = []

    # ---- Title page ----
    story.append(Spacer(1, 1 * cm))
    story.append(Paragraph("Household Energy Survey Analyzer", styles["CenteredTitle"]))
    story.append(Paragraph("Analysis Report", styles["CenteredTitle"]))
    story.append(Spacer(1, 0.5 * cm))
    story.append(Paragraph(f"Generated: {date.today().strftime('%d %B %Y')}", styles["Normal"]))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.grey))
    story.append(Spacer(1, 0.5 * cm))

    # ---- 1. Survey Overview ----
    story.append(_heading("1. Survey Overview", styles))
    dash = descriptive.get_dashboard_summary(df)
    story.append(
        _body(
            f"Total respondents: <b>{dash.get('total_respondents', 'N/A')}</b>. "
            f"Data collected from {len(dash.get('by_island', {}))} islands.",
            styles,
        )
    )
    island_rows = [("Island", "Count")] + [
        (str(k), str(v)) for k, v in dash.get("by_island", {}).items()
    ]
    story.append(_kv_table(island_rows))
    story.append(Spacer(1, 0.4 * cm))

    gender_rows = [("Gender", "Count")] + [
        (str(k), str(v)) for k, v in dash.get("by_gender", {}).items()
    ]
    story.append(_kv_table(gender_rows))
    story.append(Spacer(1, 0.5 * cm))

    # ---- 2. Likert Scale Analysis ----
    story.append(_heading("2. Likert Scale Analysis", styles))
    likert = likert_analysis.get_likert_analysis(df)
    story.append(_body(likert.get("explanation", ""), styles))
    sec_c = likert.get("section_c", {})
    sec_e = likert.get("section_e", {})
    story.append(
        _kv_table(
            [
                ("Section C – Energy Challenges", ""),
                ("Section mean", str(sec_c.get("section_mean"))),
                ("Cronbach's α", str(sec_c.get("cronbach_alpha"))),
                ("Section E – Technology Adoption", ""),
                ("Section mean", str(sec_e.get("section_mean"))),
                ("Cronbach's α", str(sec_e.get("cronbach_alpha"))),
            ]
        )
    )
    story.append(Spacer(1, 0.5 * cm))

    # ---- 3. Correlation Analysis ----
    story.append(_heading("3. Correlation Analysis", styles))
    corr = correlation.get_correlation_analysis(df)
    story.append(_body(corr.get("explanation", ""), styles))
    sig_pairs = corr.get("significant_pairs", [])[:5]
    if sig_pairs:
        rows = [("Variable 1", "Variable 2", "ρ", "p-value", "Strength")]
        for p in sig_pairs:
            rows.append((p["col1"], p["col2"], str(p["rho"]), str(p["p_value"]), p["strength"]))
        t = Table(rows, colWidths=[4 * cm, 4 * cm, 2 * cm, 2 * cm, 3 * cm])
        t.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.grey),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                ]
            )
        )
        story.append(t)
    story.append(Spacer(1, 0.5 * cm))

    # ---- 4. Hypothesis Tests ----
    story.append(_heading("4. Hypothesis Testing", styles))
    hyp = hypothesis_testing.get_hypothesis_tests(df)
    for test in hyp.get("tests", []):
        story.append(_body(test.get("interpretation", ""), styles))
    story.append(Spacer(1, 0.5 * cm))

    # ---- 5. Regression Analysis ----
    story.append(_heading("5. Regression Analysis", styles))
    reg = regression.get_regression_analysis(df)
    story.append(_body(reg.get("explanation", ""), styles))
    story.append(
        _kv_table(
            [
                ("R²", str(reg.get("r_squared"))),
                ("N observations", str(reg.get("n_observations"))),
                ("Top predictor", reg.get("predictor_importance", [{}])[0].get("predictor", "N/A") if reg.get("predictor_importance") else "N/A"),
            ]
        )
    )
    story.append(Spacer(1, 0.5 * cm))

    # ---- 6. Factor Analysis ----
    story.append(_heading("6. Factor / PCA Analysis", styles))
    fa = factor_analysis.get_factor_analysis(df)
    story.append(_body(fa.get("explanation", ""), styles))
    scree = fa.get("scree_data", [])[:6]
    if scree:
        rows = [("Component", "Eigenvalue")] + [(str(d["component"]), str(d["eigenvalue"])) for d in scree]
        story.append(_kv_table(rows))
    story.append(Spacer(1, 0.5 * cm))

    # ---- 7. Cluster Analysis ----
    story.append(_heading("7. Cluster Analysis", styles))
    cl = cluster_analysis.get_cluster_analysis(df)
    story.append(_body(cl.get("explanation", ""), styles))
    sizes = cl.get("cluster_sizes", {})
    descs = cl.get("cluster_descriptions", {})
    if sizes:
        rows = [("Cluster", "Size", "Description")]
        for cid, sz in sizes.items():
            rows.append((str(cid), str(sz), str(descs.get(cid, ""))))
        t = Table(rows, colWidths=[2 * cm, 2 * cm, 12 * cm])
        t.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.grey),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("FONTSIZE", (0, 0), (-1, -1), 8),
                ]
            )
        )
        story.append(t)
    story.append(Spacer(1, 0.5 * cm))

    # ---- 8. AI Readiness Index ----
    story.append(_heading("8. AI Readiness Index", styles))
    ai = ai_readiness.get_ai_readiness(df)
    story.append(_body(ai.get("interpretation", ""), styles))
    story.append(
        _kv_table(
            [
                ("Mean Score", str(ai.get("mean_score"))),
                ("Std Dev", str(ai.get("std_score"))),
                ("Min / Max", f"{ai.get('min_score')} / {ai.get('max_score')}"),
                ("Readiness Level", str(ai.get("readiness_level"))),
            ]
        )
    )
    story.append(Spacer(1, 0.5 * cm))

    # ---- 9. Text Analysis ----
    story.append(_heading("9. Open-Ended Response Analysis", styles))
    ta = text_analysis.get_text_analysis(df)
    story.append(_body(ta.get("interpretation", ""), styles))
    f1_kw = ta.get("F1_BiggestProblem", {}).get("top_keywords", [])[:5]
    f2_kw = ta.get("F2_DesiredImprovements", {}).get("top_keywords", [])[:5]
    if f1_kw:
        story.append(_sub("Top Keywords – Biggest Problem", styles))
        rows = [("Word", "Count")] + [(d["word"], str(d["count"])) for d in f1_kw]
        story.append(_kv_table(rows))
    if f2_kw:
        story.append(_sub("Top Keywords – Desired Improvements", styles))
        rows = [("Word", "Count")] + [(d["word"], str(d["count"])) for d in f2_kw]
        story.append(_kv_table(rows))
    story.append(Spacer(1, 0.5 * cm))

    # ---- Footer note ----
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
    story.append(
        Paragraph(
            "This report was automatically generated by the Household Energy Survey Analyzer. "
            "Results are based on uploaded survey data.",
            styles["Normal"],
        )
    )

    doc.build(story)
    return buffer.getvalue()
