REQUIRED_COLUMNS = [
    "ResponseID",
    "A1_Island",
    "A2_Gender",
    "A3_AgeGroup",
    "A4_Education",
    "A5_Occupation",
    "B1_ElectricitySource",
    "B2_HoursPerDay",
    "B3_OutageFrequency",
    "B4_ElectricityUses",
    "B5_MonthlyExpenditure",
    "C1_HighCost",
    "C2_UnreliableDaily",
    "C3_UnreliableLivelihood",
    "C4_FuelAvailability",
    "D1_AwareRenewable",
    "D2_RenewableSuitable",
    "D3_ReduceDiesel",
    "E1_Smartphone",
    "E2_Internet",
    "E3_MobileApps",
    "E4_WillingAdopt",
    "E5_TrainingInterest",
    "E6_BehaviorChange",
    "F1_BiggestProblem",
    "F2_DesiredImprovements",
]

LIKERT_COLUMNS = [
    "C1_HighCost",
    "C2_UnreliableDaily",
    "C3_UnreliableLivelihood",
    "C4_FuelAvailability",
    "D2_RenewableSuitable",
    "D3_ReduceDiesel",
    "E3_MobileApps",
    "E4_WillingAdopt",
    "E5_TrainingInterest",
    "E6_BehaviorChange",
]

CATEGORICAL_COLUMNS = [
    "A1_Island",
    "A2_Gender",
    "A3_AgeGroup",
    "A4_Education",
    "A5_Occupation",
    "B1_ElectricitySource",
    "B3_OutageFrequency",
    "B5_MonthlyExpenditure",
    "D1_AwareRenewable",
    "E1_Smartphone",
    "E2_Internet",
]


def validate_dataframe(df):
    """Validate that the DataFrame contains all required columns.

    Returns a list of missing column names (empty list means valid).
    """
    missing = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    return missing
