<?php

require_once __DIR__ . '/BaseDao.php';

class AttemptDao extends BaseDao
{
    public function __construct()
    {
        parent::__construct('attempts', ['user_id', 'quiz_id', 'score']);
    }

    public function getByUser(int $userId): array
    {
        $stmt = $this->db->prepare("SELECT * FROM attempts WHERE user_id = :user_id ORDER BY created_at DESC");
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll();
    }
        public function getLeaderboard(int $limit = 20): array
    {
        $stmt = $this->db->prepare(
            "SELECT u.id, u.name, COUNT(a.id) AS quizzes_taken, SUM(a.score) AS total_score
             FROM users u JOIN attempts a ON a.user_id = u.id
             GROUP BY u.id, u.name
             ORDER BY total_score DESC, quizzes_taken ASC
             LIMIT :limit"
        );
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}