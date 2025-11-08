import Link from 'next/link';

export default function Home() {
  return (
    <>
      {/* Header */}
      <header
        style={{
          backgroundColor: '#491d74',
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'center',
      }}
      className="w-full p-4"
    >
      <img src="/logobw.png" alt="Logo" className="h-8 w-auto" />
    </header>

      {/* Main Content */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: '20px',
          backgroundColor: '#f0f0f0',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '400px',
            padding: '30px',
            borderRadius: '10px',
            backgroundColor: 'white',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            boxSizing: 'border-box',
          }}
        >
          <Link
            href="/register"
            style={{
              padding: '12px',
              backgroundColor: '#491d74',
              color: 'white',
              borderRadius: '8px',
              textDecoration: 'none',
              textAlign: 'center',
              fontWeight: 'bold',
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'background-color 0.3s',
              width: '100%',
            }}
          >
            Register
          </Link>
          <Link
            href="/dashboard"
            style={{
              padding: '12px',
              backgroundColor: '#491d74',
              color: 'white',
              borderRadius: '8px',
              textDecoration: 'none',
              textAlign: 'center',
              fontWeight: 'bold',
              fontSize: '1rem',
              cursor: 'pointer',
              transition: 'background-color 0.3s',
              width: '100%',
            }}
          >
            Dashboard
          </Link>
        </div>
      </div>
    </>
  );
}