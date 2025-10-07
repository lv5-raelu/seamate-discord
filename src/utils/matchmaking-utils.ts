export class MatchmakingUtils {
    public static calculateNewRating(
        rating: number,
        kFactor: number,
        score: number,
        winProbability: number
    ): number {
        return Math.max(1000, rating + kFactor * (score - winProbability));
    }

    public static getScore(wins: number, total_set_matches: number): number {
        return wins / total_set_matches;
    }

    public static calculateExpectedWinProbability(
        aRating: number,
        bRating: number,
        exponentBase: number = 10,
        exponentScaleFactor: number = 400
    ): number {
        return 1 / (1 + Math.pow(exponentBase, (bRating - aRating) / exponentScaleFactor));
    }

    public static calculateKFactor(rating: number, isWinner: boolean): number {
        let kFactor: number;

        if (rating == 1000) {
            kFactor = 80;
        } else if (rating > 1000 && rating < 1100) {
            if (isWinner) {
                kFactor = 80 - ((rating - 1001) * 30) / 98;
            } else {
                kFactor = 20 + ((rating - 1001) * 30) / 98;
            }
        } else if (rating >= 1100 && rating < 1300) {
            kFactor = 50;
        } else if (rating >= 1300 && rating < 1600) {
            kFactor = 40;
        } else {
            kFactor = 32;
        }

        return kFactor;
    }
}
