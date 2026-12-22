import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useUser } from "../context/AuthContext.jsx";

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { getUser } = useUser();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm: ""
  });

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    // Validate registration fields
    if (form.username.trim() === "") {
      setError("Username cannot be empty");
      return;
    }

    if (form.email.trim() === "") {
      setError("E-mail cannot be empty");
      return;
    }

    if (form.password.trim() === "") {
      setError("Password cannot be empty");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (form.confirm.trim() === "") {
      setError("Confirm password cannot be empty");
      return;
    }

    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password
        })
      });

      const data = await res.json().catch(() => null);

      // Display registration errors
      if (!res.ok) {
        setError(
            typeof data?.error?.message === "string"
                ? data.error.message
                : typeof data?.error === "string"
                    ? data.error
                    : "Registration failed. Please try again."
        );
        return;
      }

      // Display successful registration
      setSuccess(
          typeof data?.success === "string"
              ? data.success
              : "Registration successful!"
      );

      await getUser();
      navigate("/dashboard");

    } catch (err) {
      console.error("Error: ", err);
      setError("Unable to connect to the server. Please try again.");
      setSuccess("");

    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="flex center">
        <div className="w-full max-w-md">

          {/* Error message */}
          {error && (
              <div className="error message" role="alert">
                <div className="text-sm">{error}</div>
              </div>
          )}

          {/* Success message */}
          {!error && success && (
              <div className="success message" role="status">
                <div className="text-sm">{success}</div>
              </div>
          )}

          <div className="card p-3">

            <h3>Register</h3>

            <form onSubmit={handleSubmit}>

              <input
                  className="form-control mb-1"
                  placeholder="Username"
                  name="username"
                  value={form.username}
                  onChange={handleFormChange}
                  type="text"
                  autoComplete="username"
                  aria-label="Username"
              />

              <input
                  className="form-control mb-1"
                  placeholder="E-mail"
                  name="email"
                  value={form.email}
                  onChange={handleFormChange}
                  type="email"
                  autoComplete="email"
                  aria-label="E-mail"
              />

              <input
                  className="form-control mb-1"
                  placeholder="Password"
                  name="password"
                  value={form.password}
                  onChange={handleFormChange}
                  type="password"
                  autoComplete="new-password"
                  aria-label="Password"
              />

              <input
                  className="form-control mb-1"
                  placeholder="Confirm password"
                  name="confirm"
                  value={form.confirm}
                  onChange={handleFormChange}
                  type="password"
                  autoComplete="new-password"
                  aria-label="Confirm password"
              />

              <button
                  type="submit"
                  className="btn-full"
                  disabled={loading}
              >
                {loading ? "Registering..." : "Register"}
              </button>

            </form>

            <small className="text-xs">
              By registering you agree with our{" "}
              <Link to="">Terms of Service</Link> &{" "}
              <Link to="">Privacy Policy</Link>
            </small>

            <div className="b-t-1 mt-1">
              <label className="flex center mt-1">
                Or continue with
              </label>

              <button
                  type="button"
                  className="btn-full social-btn-google mt-1"
                  aria-label="Continue with Google"
              >
                <i className="fa-brands fa-google"></i>
              </button>
            </div>

          </div>
        </div>
      </div>
  );
}