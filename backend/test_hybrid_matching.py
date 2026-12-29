from types import SimpleNamespace

from matching_engine import calculate_match_score


def make_profile(
    interests,
    bio,
    relationship_goal,
    department="Information Technology",
    course="M.Tech",
):
    return SimpleNamespace(
        interests=interests,
        bio=bio,
        relationship_goal=relationship_goal,
        department=department,
        course=course,
    )


current_user = make_profile(
    interests=["Coding & Technology", "Reading", "Gaming"],
    bio="I enjoy building software, learning new technologies, and solving programming problems.",
    relationship_goal="Long-term relationship",
)

candidate_similar = make_profile(
    interests=["Coding & Technology", "Reading", "Gaming"],
    bio="I love programming, developing applications, and exploring innovative technology.",
    relationship_goal="Long-term",
)

candidate_different = make_profile(
    interests=["Gardening", "Cooking", "Travelling"],
    bio="I enjoy growing vegetables, preparing meals, and exploring nature.",
    relationship_goal="Friendship",
)

candidate_partial = make_profile(
    interests=["Coding & Technology"],
    bio="",
    relationship_goal="",
    department="",
    course="",
)


tests = [
    ("Similar profile", candidate_similar),
    ("Different profile", candidate_different),
    ("Incomplete profile", candidate_partial),
]

print("\n========================================")
print(" CampusConnect Hybrid Matching Evaluation")
print("========================================\n")

results = {}

for label, candidate in tests:
    result = calculate_match_score(current_user, candidate)
    results[label] = result

    print(label)
    print(f"Compatibility: {result['score']}")
    print(f"Information coverage: {result['match_confidence']}%")
    print(f"Shared interests: {result['common_interests']}")
    print(f"Reasons: {result['match_reasons']}")
    print("-" * 40)

similar_score = results["Similar profile"]["score"]
different_score = results["Different profile"]["score"]

if similar_score > different_score:
    print("PASS: Similar profile ranked above different profile.")
else:
    print("REVIEW: Similar profile did not rank higher.")

print("\nEvaluation complete.")