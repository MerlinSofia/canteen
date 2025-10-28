<?php
include '../config.php';
verifyToken();

try {
    // Get menu items
    $stmt = $pdo->query("SELECT * FROM menu_items ORDER BY name");
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get categories with count
    $stmt = $pdo->query("
        SELECT c.*, COUNT(m.id) as item_count 
        FROM categories c 
        LEFT JOIN menu_items m ON c.name = m.category 
        GROUP BY c.id, c.name
    ");
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'items' => $items,
        'categories' => $categories
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch data: ' . $e->getMessage()]);
}
?>