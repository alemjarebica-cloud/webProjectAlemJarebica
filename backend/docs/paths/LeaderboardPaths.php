<?php

use OpenApi\Attributes as OA;

class LeaderboardPaths
{
    #[OA\Get(
        path: '/leaderboard', tags: ['attempts'], summary: 'Top players by total score (any logged-in user)',
        responses: [
            new OA\Response(response: 200, description: 'Leaderboard, best player first',
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/LeaderboardEntry'))),
            new OA\Response(response: 401, description: 'Missing or invalid token', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getLeaderboard() {}
}