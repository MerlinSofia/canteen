<?php
include '../config.php';
verifyToken();

$method = $_SERVER['REQUEST_METHOD'];
$itemId = $_GET['id'] ?? null;

if (!$itemId) {
    http_response_code(400);
    echo json_encode(['error' => 'Item ID required']);
    exit();
}

try {
    switch ($method) {
        case 'PUT':
            $input = json_decode(file_get_contents('php://input'), true);
            
            $stmt = $pdo->prepare("
                UPDATE menu_items 
                SET name=?, description=?, price=?, category=?, prep_time=?, is_available=?, image_url=?
                WHERE id=?
            ");
            
            $stmt->execute([
                $input['name'],
                $input['description'], 
                $input['price'],
                $input['category'],
                $input['prep_time'],
                $input['is_available'] ? 1 : 0,
                $input['image_url'] ?? '',
                $itemId
            ]);
            
            // Return updated item
            $stmt = $pdo->prepare("SELECT * FROM menu_items WHERE id = ?");
            $stmt->execute([$itemId]);
            $updatedItem = $stmt->fetch(PDO::FETCH_ASSOC);
            
            echo json_encode($updatedItem);
            break;
            
        case 'DELETE':
            $stmt = $pdo->prepare("DELETE FROM menu_items WHERE id = ?");
            $stmt->execute([$itemId]);
            
            echo json_encode(['message' => 'Item deleted successfully']);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Operation failed: ' . $e->getMessage()]);
}
?>