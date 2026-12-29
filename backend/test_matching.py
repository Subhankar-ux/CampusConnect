from types import SimpleNamespace
from matching_engine import calculate_match_score


student_a = SimpleNamespace(
    interests=["Coding & Technology", "Music", "Movies"],
    bio="I enjoy programming, music, and watching movies.",
    relationship_goal="Long-term relationship",
)

student_b = SimpleNamespace(
    interests=["Coding & Technology", "Music", "Travelling"],
    bio="I love coding, listening to music, and exploring new places.",
    relationship_goal="Long-term relationship",
)

result = calculate_match_score(student_a, student_b)

print("Matching result:")
print(result)