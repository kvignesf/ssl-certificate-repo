import React, { useState } from "react";

const cardDefs = [
  {
    key: "daysLeft",
    headline: "Days Left",
    color: "#ff5858",
    bg: "#ffdede",
    valueKey: "daysLeft",
    headlineColor: "#fff",
  },
  {
    key: "validFrom",
    headline: "Issue Date",
    color: "#37d67a",
    bg: "#d7f7e6",
    valueKey: "validFrom",
    headlineColor: "#fff",
  },
  {
    key: "validTo",
    headline: "Expiry Date",
    color: "#399fff",
    bg: "#d6ecfe",
    valueKey: "validTo",
    headlineColor: "#fff",
  },
  {
    key: "issuer",
    headline: "Issuing Authority",
    color: "#a259e6",
    bg: "#eee0fc",
    valueKey: "issuer",
    headlineColor: "#fff",
  },
];

function App() {
  const [domain, setDomain] = useState("");
  const [currentData, setCurrentData] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setCurrentData(null);

    try {
      const response = await fetch(
        `http://localhost:7071/api/GetSslDetails?domain=${encodeURIComponent(domain)}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch certificate data");
      }
      const result = await response.json();
      setCurrentData(result);
      setHistory((prev) => [
        { ...result, searchedAt: new Date().toISOString() },
        ...prev.filter((entry) => entry.domain !== result.domain),
      ]);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background: "linear-gradient(135deg, #3a1774 0%, #512da8 100%)",
        fontFamily: "Segoe UI, Arial, sans-serif",
        paddingTop: "40px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "75vw",
          minWidth: "350px",
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "38px 34px",
          borderRadius: "24px",
          background: "rgba(24, 12, 62, 0.95)",
          boxShadow: "0 6px 36px rgba(0,0,0,0.14)",
        }}
      >
        <h1
          style={{
            marginBottom: "38px",
            textAlign: "center",
            letterSpacing: "1px",
            color: "#fff",
            fontWeight: 700,
            fontSize: "2.8rem",
            textShadow: "0 2px 8px rgba(80,40,120,0.20)",
          }}
        >
          SSL Certificate Dashboard
        </h1>
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            gap: "18px",
            marginBottom: "32px",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <input
            type="text"
            placeholder="Enter domain, e.g. google.com"
            value={domain}
            required
            onChange={(e) => setDomain(e.target.value)}
            style={{
              flex: "1 0 65%",
              padding: "16px 22px",
              border: "none",
              borderRadius: "12px",
              fontSize: "20px",
              background: "#2e2055",
              color: "#fbfcff",
              fontWeight: 500,
              outline: "none",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "16px 44px",
              borderRadius: "12px",
              border: "none",
              background: "#9c39ea",
              color: "#fff",
              fontSize: "22px",
              fontWeight: 600,
              boxShadow: "0 2px 12px rgba(80,40,120,0.14)",
              cursor: "pointer",
              transition: "background 0.2s",
            }}
            disabled={loading}
          >
            {loading ? "Checking..." : "Fetch Details"}
          </button>
        </form>

        {error && (
          <div
            style={{
              color: "#ff6b6b",
              textAlign: "center",
              marginBottom: "22px",
              fontWeight: 600,
              fontSize: "1.2rem",
            }}
          >
            {error}
          </div>
        )}

        {/* Current SSL Details in Colored Cards with Headline Bars */}
        {currentData && (
          <div
            style={{
              display: "flex",
              gap: "30px",
              marginBottom: "46px",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {cardDefs.map((card) => (
              <div
                key={card.key}
                style={{
                  width: "230px",
                  minWidth: "170px",
                  padding: "0",
                  borderRadius: "18px",
                  boxShadow: `0 4px 16px ${card.bg}`,
                  background: card.bg,
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                }}
              >
                {/* Headline Bar */}
                <div
                  style={{
                    width: "100%",
                    background: card.color,
                    borderTopLeftRadius: "18px",
                    borderTopRightRadius: "18px",
                    color: card.headlineColor,
                    fontWeight: 700,
                    fontSize: "1.2rem",
                    letterSpacing: "0.5px",
                    padding: "13px 0 9px 0",
                    textShadow: "0 2px 8px rgba(0,0,0,.08)",
                  }}
                >
                  {card.headline}
                </div>
                {/* Stat Value */}
                <div
                  style={{
                    fontSize: card.key === "daysLeft" ? "2.3rem" : "1.19rem",
                    fontWeight: "bold",
                    color: "#292747",
                    padding: "24px",
                    wordBreak: "break-word"
                  }}
                >
                  {currentData[card.valueKey]}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search History */}
        {history.length > 0 && (
          <div style={{ marginTop: "34px" }}>
            <h2
              style={{
                color: "#fff",
                marginBottom: "22px",
                fontWeight: 600,
                letterSpacing: ".5px",
                fontSize: "1.45rem",
              }}
            >
              Previously Searched Domains
            </h2>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "24px",
              }}
            >
              {history.map((item) => (
                <div
                  key={item.domain}
                  style={{
                    borderRadius: "10px",
                    background: "#e7e8fa",
                    minWidth: "320px",
                    padding: "18px 28px",
                    boxShadow: "0 4px 12px rgba(65,38,100,0.06)",
                    color: "#312156",
                    display: "flex",
                    alignItems: "center",
                    gap: "18px",
                  }}
                >
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${item.domain}`}
                    alt={`${item.domain} logo`}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "6px",
                      background: "#fff",
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontWeight: "bold",
                        color: "#7c3aed",
                        fontSize: "1.1rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      {item.domain}
                    </div>
                    <div style={{ margin: "10px 0" }}>
                      <b>Issuer:</b> {item.issuer}
                    </div>
                    <div style={{ marginTop: "5px" }}>
                      <span style={{ color: "#ff5858", fontWeight: "bold" }}>
                        {item.daysLeft} Days Left
                      </span>
                      {" | "}
                      <span style={{ color: "#37d67a", fontWeight: "bold" }}>
                        {item.validFrom} Issue
                      </span>
                      {" | "}
                      <span style={{ color: "#399fff", fontWeight: "bold" }}>
                        {item.validTo} Expiry
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

