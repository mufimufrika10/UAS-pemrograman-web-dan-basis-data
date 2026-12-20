<?php

require_once "koneksi.php";

header("Content-Type: application/json");

$query = mysqli_query($conn, "SELECT * FROM films ORDER BY id DESC");

$data = [];

while ($row = mysqli_fetch_assoc($query)) {
    $data[] = $row;
}

echo json_encode($data);

?>