export default function ApiHomePage() {
  return (
    <main>
      <p>HOP DONESI · PLATFORM API</p>
      <h1>HOP API foundation</h1>
      <p>
        The central API application is initialized. The health endpoint is
        available at <code>/api/v1/health</code>.
      </p>
      <p>
        Business modules and Supabase-backed operations are intentionally not
        exposed until authentication, authorization, validation and migrations
        are implemented.
      </p>
    </main>
  );
}
