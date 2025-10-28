<?php
header('Content-Type: application/json');
echo json_encode([
    'message' => 'College Canteen Admin API',
    'version' => '1.0',
    'endpoints' => [
        'GET /api/admin/stats' => 'Get dashboard statistics',
        'GET /api/admin/menu-items' => 'Get all menu items',
        'POST /api/admin/menu-items' => 'Create new menu item',
        'PUT /api/admin/menu-items/{id}' => 'Update menu item',
        'DELETE /api/admin/menu-items/{id}' => 'Delete menu item',
        'GET /api/admin/home-content' => 'Get home page content',
        'PUT /api/admin/home-content' => 'Update home page content',
        'GET /api/admin/recent-orders' => 'Get recent orders'
    ]
]);
?>