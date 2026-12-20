<?php
require_once "koneksi.php";
header("Content-Type: application/json");

$query = "
    SELECT
        b.booking_code,
        b.customer_name,
        f.title AS film,
        s.show_date,
        s.show_time,
        t.seat_number,
        t.price,
        b.status
    FROM tickets t
    JOIN bookings b ON t.booking_id = b.id
    JOIN showtimes s ON t.showtime_id = s.id
    JOIN films f ON s.film_id = f.id
    ORDER BY s.show_date DESC
";

$result = mysqli_query($conn, $query);

$data = [];

while ($row = mysqli_fetch_assoc($result)) {
    $data[] = $row;
}

echo json_encode($data);
?>