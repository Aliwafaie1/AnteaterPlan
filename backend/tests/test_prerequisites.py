
from app.domain.prerequisites import PrerequisiteRule

def test_no_prerequisites():
    rule = PrerequisiteRule()

    assert rule.is_satisfied(set())

def test_and_prerequisites():
    rule = PrerequisiteRule(
        required=["A", "B"]
    )

    assert rule.is_satisfied({"A", "B"})
    assert not rule.is_satisfied({"A"})

def test_or_prerequisites():
    rule = PrerequisiteRule(
        alternatives=[["A", "B"]]
    )

    assert rule.is_satisfied({"A"})
    assert rule.is_satisfied({"B"})
    assert not rule.is_satisfied(set())

def test_combined_prerequisites():
    rule = PrerequisiteRule(
        required=["A"],
        alternatives=[["B", "C"]]
    )

    assert rule.is_satisfied({"A", "B"})
    assert rule.is_satisfied({"A", "C"})
    assert not rule.is_satisfied({"B", "C"})

def test_multiple_alternative_groups():
    rule = PrerequisiteRule(
        required=["A"],
        alternatives=[["B", "C"], ["D", "E"]]
    )

    assert rule.is_satisfied({"A", "B", "D"})
    assert rule.is_satisfied({"A", "C", "E"})
    assert not rule.is_satisfied({"A", "B"})

def test_unrelated_completed_courses():
    rule = PrerequisiteRule(
        required=["A"]
    )

    assert not rule.is_satisfied({"X", "Y", "Z"})
    