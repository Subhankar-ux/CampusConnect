from matching_engine import calculate_semantic_similarity


# Synthetic student bios for evaluating semantic similarity

student_a = (
    "I enjoy building software and exploring new technologies."
)

student_b = (
    "Coding is my passion, and I love learning about innovative tech."
)

student_c = (
    "I enjoy gardening, growing vegetables, and caring for plants."
)

student_d = (
    "I love programming, developing applications, "
    "and solving challenging coding problems."
)


def compare_bios(bio_a, bio_b):
    score = calculate_semantic_similarity(bio_a, bio_b)
    return round(score * 100, 2)


tests = [
    (
        "A vs B: Different wording, similar interests",
        student_a,
        student_b,
    ),
    (
        "A vs C: Different interests",
        student_a,
        student_c,
    ),
    (
        "A vs D: Related software interests",
        student_a,
        student_d,
    ),
]

print("\n========================================")
print(" CampusConnect Semantic Matching Test")
print("========================================\n")

results = {}

for description, bio_1, bio_2 in tests:
    score = compare_bios(bio_1, bio_2)
    results[description] = score

    print(description)
    print(f"Semantic similarity: {score}%")
    print()

print("========================================")
print(" Evaluation")
print("========================================")

if results[tests[0][0]] > results[tests[1][0]]:
    print(
        "PASS: The model considers the semantically similar "
        "bios more similar than the unrelated bios."
    )
else:
    print(
        "REVIEW: The expected similarity ordering was not observed."
    )

if results[tests[2][0]] > results[tests[1][0]]:
    print(
        "PASS: The model recognizes related software interests."
    )
else:
    print(
        "REVIEW: Software-related bios were not scored higher "
        "than the unrelated bios."
    )

print("\nNote: These are similarity estimates, not probabilities.")