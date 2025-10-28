<?php
include '../config.php';
verifyToken();

// Get stats from database
try {
    $totalUsers = $pdo->query("SELECT COUNT(*) as count FROM users")->fetch()['count'];
    $totalItems = $pdo->query("SELECT COUNT(*) as count FROM menu_items")->fetch()['count'];
    $totalOrders = $pdo->query("SELECT COUNT(*) as count FROM orders")->fetch()['count'];
    $revenue = $pdo->query("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status='completed'")->fetch()['total'];

    echo json_encode([
        'totalUsers' => (int)$totalUsers,
        'totalItems' => (int)$totalItems,
        'totalOrders' => (int)$totalOrders,
        'revenue' => (float)$revenue
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch stats: ' . $e->getMessage()]);
}
?>