import re
from functools import lru_cache


# ==========================================
# Configuration
# ==========================================

INTEREST_WEIGHT = 0.40
BIO_WEIGHT = 0.30
GOAL_WEIGHT = 0.20
CONTEXT_WEIGHT = 0.10

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


# ==========================================
# Text normalization
# ==========================================


def normalize_text(value):
    """Normalize text for consistent comparisons."""

    if not value:
        return ""

    return re.sub(r"\s+", " ", str(value).strip().casefold())


def normalize_goal(value):
    """Normalize common variations of relationship goals."""

    goal = normalize_text(value)

    if not goal:
        return ""

    # Normalize spaces and punctuation.
    goal = re.sub(r"[_]+", " ", goal)
    goal = re.sub(r"\s+", " ", goal)
    goal = goal.strip(" .,!?:;-")

    goal_aliases = {
        "long-term": "long-term relationship",
        "long term": "long-term relationship",
        "long term relationship": "long-term relationship",
        "long-term relationship": "long-term relationship",
        "friend": "friendship",
        "friends": "friendship",
        "not sure": "not sure yet",
    }

    return goal_aliases.get(goal, goal)


# ==========================================
# Local semantic AI model
# ==========================================


@lru_cache(maxsize=1)
def load_semantic_model():
    """Load the embedding model once and reuse it."""

    from sentence_transformers import SentenceTransformer

    return SentenceTransformer(MODEL_NAME)

def calculate_semantic_similarity(text_a, text_b):
    """Compare two texts using semantic embeddings."""

    text_a = normalize_text(text_a)
    text_b = normalize_text(text_b)

    if not text_a or not text_b:
        return 0.0

    model = load_semantic_model()

    embeddings = model.encode(
        [text_a, text_b],
        normalize_embeddings=True,
        convert_to_numpy=True,
    )

    similarity = float(embeddings[0] @ embeddings[1])

    return max(0.0, min(1.0, similarity))


# ==========================================
# Main matching engine
# ==========================================


def calculate_match_score(user_profile, candidate_profile):
    """
    Calculate an experimental profile compatibility score.

    Weights:
    - Shared interests: 40%
    - Semantic bio similarity: 30%
    - Relationship goal alignment: 20%
    - Shared academic context: 10%

    Missing components are excluded and remaining
    weights are normalized.
    """

    # ------------------------------------------
    # 1. Compare interests
    # ------------------------------------------

    user_interest_map = {
        normalize_text(item): str(item).strip()
        for item in (user_profile.interests or [])
        if normalize_text(item)
    }

    candidate_interest_map = {
        normalize_text(item): str(item).strip()
        for item in (candidate_profile.interests or [])
        if normalize_text(item)
    }

    user_interests = set(user_interest_map)
    candidate_interests = set(candidate_interest_map)

    common_interests = user_interests & candidate_interests
    all_interests = user_interests | candidate_interests

    interest_score = (
        len(common_interests) / len(all_interests) if all_interests else None
    )

    # Preserve the original display names.
    display_common_interests = sorted(
        [user_interest_map[item] for item in common_interests],
        key=str.casefold,
    )

    # ------------------------------------------
    # 2. Compare bios using semantic AI
    # ------------------------------------------

    user_bio = normalize_text(user_profile.bio)
    candidate_bio = normalize_text(candidate_profile.bio)

    if user_bio and candidate_bio:
        bio_score = calculate_semantic_similarity(
            user_bio,
            candidate_bio,
        )
    else:
        bio_score = None

    # ------------------------------------------
    # 3. Compare relationship goals
    # ------------------------------------------

    user_goal = normalize_goal(user_profile.relationship_goal)
    candidate_goal = normalize_goal(candidate_profile.relationship_goal)

    if user_goal and candidate_goal:
        goal_score = float(user_goal == candidate_goal)
    else:
        goal_score = None

    # ------------------------------------------
    # 4. Compare academic context
    # ------------------------------------------

    context_fields = [
        ("department", user_profile.department, candidate_profile.department),
        ("course", user_profile.course, candidate_profile.course),
    ]

    comparable_fields = [
        (field, normalize_text(user_value), normalize_text(candidate_value))
        for field, user_value, candidate_value in context_fields
        if normalize_text(user_value) and normalize_text(candidate_value)
    ]

    if comparable_fields:
        context_score = sum(
            1.0 if user_value == candidate_value else 0.0
            for _, user_value, candidate_value in comparable_fields
        ) / len(comparable_fields)
    else:
        context_score = None

    # ------------------------------------------
    # 5. Calculate normalized compatibility
    # ------------------------------------------

    components = [
        ("interests", interest_score, INTEREST_WEIGHT),
        ("bio", bio_score, BIO_WEIGHT),
        ("relationship_goal", goal_score, GOAL_WEIGHT),
        ("academic_context", context_score, CONTEXT_WEIGHT),
    ]

    available_components = [
        (name, score, weight) for name, score, weight in components if score is not None
    ]

    total_weight = sum(weight for _, _, weight in available_components)

    if total_weight:
        total_score = (
            sum(score * weight for _, score, weight in available_components)
            / total_weight
            * 100
        )
    else:
        total_score = None

    # ------------------------------------------
    # 6. Generate evidence-based explanations
    # ------------------------------------------

    reasons = []

    # Shared interests
    if common_interests:
        count = len(common_interests)

        label = "interest" if count == 1 else "interests"

        reasons.append(
            f"You share {count} {label}: " + ", ".join(display_common_interests)
        )

    # Bio similarity
    if bio_score is not None:
        if bio_score >= 0.75:
            reasons.append("Your bios have strong semantic similarity")
        elif bio_score >= 0.60:
            reasons.append("Your bios have some semantic similarities")

    # Relationship goals
    if goal_score == 1.0:
        reasons.append("You have the same stated relationship goal")

    # Shared academic context
    shared_context = [
        field
        for field, user_value, candidate_value in comparable_fields
        if user_value == candidate_value
    ]

    if len(shared_context) == 2:
        reasons.append("You share the same department and course")
    elif shared_context == ["department"]:
        reasons.append("You belong to the same department")
    elif shared_context == ["course"]:
        reasons.append("You are enrolled in the same course")

    if not reasons:
        reasons.append(
            "No strong compatibility signals were identified "
            "from the available profile information"
        )

    # ------------------------------------------
    # 7. Calculate information coverage
    # ------------------------------------------

    information_coverage = round(
        total_weight
        / (INTEREST_WEIGHT + BIO_WEIGHT + GOAL_WEIGHT + CONTEXT_WEIGHT)
        * 100,
        1,
    )

    # ------------------------------------------
    # 8. Return score and explanation details
    # ------------------------------------------

    score_breakdown = {
        name: round(score * 100, 2) if score is not None else None
        for name, score, _ in components
    }

    return {
        "score": round(total_score, 2) if total_score is not None else None,
        "common_interests": display_common_interests,
        "match_reasons": reasons,
        "match_confidence": information_coverage,
        "score_breakdown": score_breakdown,
    }

    # ==========================================


# Adaptive recommendation ranking
# ==========================================

MIN_ACCEPTED_CONNECTIONS_FOR_PERSONALIZATION = 2
MAX_PERSONALIZATION_BOOST = 5.0


def calculate_personalization_boost(
    user_profile,
    candidate_profile,
    successful_profiles,
):
    """
    Calculate a small, experimental personalization boost.

    Signals:
    - 50% similarity between the user's and candidate's interests.
    - 50% average similarity between the candidate's interests
      and accepted connections' interests.

    Returns a value between 0 and MAX_PERSONALIZATION_BOOST.
    """

    if not successful_profiles:
        return 0.0

    def get_normalized_interests(profile):
        return {
            normalize_text(item)
            for item in (profile.interests or [])
            if normalize_text(item)
        }

    user_interests = get_normalized_interests(user_profile)
    candidate_interests = get_normalized_interests(candidate_profile)

    if not user_interests or not candidate_interests:
        return 0.0

    # Signal 1: similarity between the user and the candidate.
    user_union = user_interests | candidate_interests
    user_common = user_interests & candidate_interests

    user_similarity = len(user_common) / len(user_union)

    # Signal 2: average similarity with accepted connections.
    connection_similarities = []

    for successful_profile in successful_profiles:
        successful_interests = get_normalized_interests(successful_profile)

        if not successful_interests:
            continue

        union = candidate_interests | successful_interests
        common = candidate_interests & successful_interests

        if union:
            connection_similarities.append(len(common) / len(union))

    if connection_similarities:
        connection_similarity = sum(connection_similarities) / len(
            connection_similarities
        )
    else:
        connection_similarity = user_similarity

    combined_similarity = 0.50 * user_similarity + 0.50 * connection_similarity

    return round(
        combined_similarity * MAX_PERSONALIZATION_BOOST,
        2,
    )


MAX_INTERACTION_BOOST = 3.0


def calculate_interaction_boost(
    candidate_profile,
    interacted_profiles,
):
    """
    Calculate a small ranking adjustment based on interests
    of profiles the user has previously chosen to connect with.

    This is an experimental heuristic, not a trained ML model.
    Returns a value between 0 and MAX_INTERACTION_BOOST.
    """

    if not interacted_profiles:
        return 0.0

    def get_interests(profile):
        return {
            normalize_text(item)
            for item in (profile.interests or [])
            if normalize_text(item)
        }

    candidate_interests = get_interests(candidate_profile)

    if not candidate_interests:
        return 0.0

    similarities = []

    for interacted_profile in interacted_profiles:
        previous_interests = get_interests(interacted_profile)

        if not previous_interests:
            continue

        union = candidate_interests | previous_interests
        common = candidate_interests & previous_interests

        if union:
            similarities.append(len(common) / len(union))

    if not similarities:
        return 0.0

    average_similarity = sum(similarities) / len(similarities)

    return round(
        average_similarity * MAX_INTERACTION_BOOST,
        2,
    )
