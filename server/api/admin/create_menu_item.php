<?php
include '../config.php';
verifyToken();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = json_decode(file_get_contents('php://input'), true);
        
        $stmt = $pdo->prepare("
            INSERT INTO menu_items (name, description, price, category, prep_time, is_available, image_url) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        
        $stmt->execute([
            $input['name'],
            $input['description'], 
            $input['price'],
            $input['category'],
            $input['prep_time'],
            $input['is_available'] ? 1 : 0,
            $input['image_url'] ?? ''
        ]);
        
        $newItemId = $pdo->lastInsertId();
        
        // Return the created item
        $stmt = $pdo->prepare("SELECT * FROM menu_items WHERE id = ?");
        $stmt->execute([$newItemId]);
        $newItem = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode($newItem);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to create item: ' . $e->getMessage()]);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}
?>