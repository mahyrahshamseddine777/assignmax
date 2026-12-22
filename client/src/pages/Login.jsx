import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/AuthContext";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { getUser } = useUser();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: ""
  });

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (loading) return;

    if (form.username.trim() === "") {
      setError("Username cannot be empty");
      return;
    }

    if (form.password.trim() === "") {
      setError("Password cannot be empty");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          username: form.username,
          password: form.password
        })
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setError(
            typeof data?.error === "string"
                ? data.error
                : "Unable to log in. Please try again."
        );
        return;
      }

      await getUser();
      navigate("/dashboard");

    } catch (err) {
      console.error("Error: ", err);
      setError("Unable to connect to the server. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="flex center">
        <div className="w-full max-w-md">
          <div className="card p-3">

            <h3>Login</h3>

            <form onSubmit={handleSubmit}>

              <input
                  className="form-control mb-1"
                  placeholder="Username"
                  name="username"
                  value={form.username}
                  onChange={handleFormChange}
                  type="text"
                  autoComplete="username"
              />

              <input
                  className="form-control mb-1"
                  placeholder="Password"
                  name="password"
                  value={form.password}
                  onChange={handleFormChange}
                  type="password"
                  autoComplete="current-password"
              />

              {error && (
                  <div
                      role="alert"
                      className="mb-1"
                      style={{
                        backgroundColor: "#f8d7da",
                        color: "#842029",
                        border: "1px solid #f5c2c7",
                        borderRadius: "5px",
                        padding: "10px",
                        fontSize: "14px"
                      }}
                  >
                    {error}
                  </div>
              )}

              <div className="mb-1 flex align-center">
                <input id="remember" type="checkbox" />
                <label htmlFor="remember">Remember me</label>
              </div>

              <button
                  type="submit"
                  className="mb-2 btn-full"
                  disabled={loading}
              >
                {loading ? "Logging in..." : "Login"}
              </button>

            </form>

            <div className="b-t-1">
              <label className="flex center mt-1">
                Or continue with
              </label>

              <button
                  type="button"
                  className="btn-full social-btn-google mt-1"
              >
                <i className="fa-brands fa-google"></i>
              </button>
            </div>

          </div>
        </div>
      </div>
  );
}