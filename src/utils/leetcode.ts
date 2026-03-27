type DifficultyKey = "Easy" | "Medium" | "Hard";

type GraphQLDifficultyEntry = {
  difficulty: string;
  count: number;
};

type GraphQLResponse = {
  data?: {
    allQuestionsCount?: GraphQLDifficultyEntry[];
    matchedUser?: {
      profile?: {
        ranking?: number;
        userAvatar?: string;
        reputation?: number;
        realName?: string;
        countryName?: string;
        school?: string;
      };
      submitStatsGlobal?: {
        acSubmissionNum?: GraphQLDifficultyEntry[];
      };
      languageProblemCount?: {
        languageName: string;
        problemsSolved: number;
      }[];
    } | null;
  };
};

export type LeetCodeDifficultyStat = {
  label: DifficultyKey;
  solved: number;
  total: number;
  percent: number;
  tone: "easy" | "medium" | "hard";
};

export type LeetCodeProfile = {
  username: string;
  profileUrl: string;
  displayName: string;
  avatar: string;
  ranking: number;
  reputation: number;
  country: string;
  school: string;
  solved: number;
  total: number;
  coveragePercent: number;
  languages: {
    name: string;
    solved: number;
  }[];
  stats: LeetCodeDifficultyStat[];
  source: "live" | "fallback";
  fetchedAt: string;
};

const FALLBACK_PROFILE: Record<string, LeetCodeProfile> = {
  VF7ZeG63mQ: {
    username: "VF7ZeG63mQ",
    profileUrl: "https://leetcode.com/u/VF7ZeG63mQ/",
    displayName: "koharuu",
    avatar:
      "https://assets.leetcode.com/users/VF7ZeG63mQ/avatar_1758786530.png",
    ranking: 5000001,
    reputation: 0,
    country: "Singapore",
    school: "National University of Singapore",
    solved: 11,
    total: 3879,
    coveragePercent: 0.28,
    languages: [
      { name: "Java", solved: 10 },
      { name: "JavaScript", solved: 1 },
    ],
    stats: [
      { label: "Easy", solved: 9, total: 933, percent: 0.96, tone: "easy" },
      { label: "Medium", solved: 2, total: 2030, percent: 0.1, tone: "medium" },
      { label: "Hard", solved: 0, total: 916, percent: 0, tone: "hard" },
    ],
    source: "fallback",
    fetchedAt: "2026-03-25",
  },
};

const LEETCODE_QUERY = `
  query userPublicProfile($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      profile {
        ranking
        userAvatar
        reputation
        realName
        countryName
        school
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      languageProblemCount {
        languageName
        problemsSolved
      }
    }
  }
`;

const difficultyLabels: DifficultyKey[] = ["Easy", "Medium", "Hard"];
const numberFormatter = new Intl.NumberFormat("en-US");

function getCount(
  entries: GraphQLDifficultyEntry[] | undefined,
  difficulty: DifficultyKey | "All"
) {
  return entries?.find(item => item.difficulty === difficulty)?.count ?? 0;
}

function buildProfileFromResponse(
  username: string,
  payload: GraphQLResponse["data"]
): LeetCodeProfile | null {
  const matchedUser = payload?.matchedUser;

  if (!matchedUser?.profile) {
    return null;
  }

  const solved = getCount(
    matchedUser.submitStatsGlobal?.acSubmissionNum,
    "All"
  );
  const total = getCount(payload?.allQuestionsCount, "All");
  const stats = difficultyLabels.map(label => {
    const solvedCount = getCount(
      matchedUser.submitStatsGlobal?.acSubmissionNum,
      label
    );
    const totalCount = getCount(payload?.allQuestionsCount, label);

    return {
      label,
      solved: solvedCount,
      total: totalCount,
      percent:
        totalCount > 0
          ? Number(((solvedCount / totalCount) * 100).toFixed(2))
          : 0,
      tone: label.toLowerCase() as "easy" | "medium" | "hard",
    };
  });

  return {
    username,
    profileUrl: `https://leetcode.com/u/${username}/`,
    displayName: matchedUser.profile.realName?.trim() || username,
    avatar:
      matchedUser.profile.userAvatar ||
      "https://assets.leetcode.com/static_assets/public/images/default_avatar.jpg",
    ranking: matchedUser.profile.ranking ?? 0,
    reputation: matchedUser.profile.reputation ?? 0,
    country: matchedUser.profile.countryName || "Unknown",
    school: matchedUser.profile.school || "Hidden",
    solved,
    total,
    coveragePercent:
      total > 0 ? Number(((solved / total) * 100).toFixed(2)) : 0,
    languages:
      matchedUser.languageProblemCount
        ?.filter(language => language.problemsSolved > 0)
        .sort((a, b) => b.problemsSolved - a.problemsSolved)
        .slice(0, 3)
        .map(language => ({
          name: language.languageName,
          solved: language.problemsSolved,
        })) ?? [],
    stats,
    source: "live",
    fetchedAt: new Date().toISOString().slice(0, 10),
  };
}

export function formatLeetCodeNumber(value: number) {
  return numberFormatter.format(value);
}

export async function fetchLeetCodeProfile(username: string) {
  try {
    const response = await fetch("https://leetcode.com/graphql/", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        referer: "https://leetcode.com/",
        origin: "https://leetcode.com",
        "user-agent": "Mozilla/5.0",
      },
      body: JSON.stringify({
        operationName: "userPublicProfile",
        variables: { username },
        query: LEETCODE_QUERY,
      }),
    });

    if (!response.ok) {
      throw new Error(`LeetCode request failed: ${response.status}`);
    }

    const data = (await response.json()) as GraphQLResponse;
    const profile = buildProfileFromResponse(username, data.data);

    if (profile) {
      return profile;
    }
  } catch (error) {
    console.warn(`[leetcode] failed to fetch profile for ${username}`, error);
  }

  return FALLBACK_PROFILE[username] ?? null;
}
