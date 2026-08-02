export default function Admin() {
  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <h2>Admin Panel</h2>
      <p>This route is protected — only users with the "admin" role can reach it.</p>
    </div>
  );
}
