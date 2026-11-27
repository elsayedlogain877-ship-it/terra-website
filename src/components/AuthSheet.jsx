import { useState } from "react";
import Sheet from "./Sheet.jsx";
import PhotoPick from "./PhotoPick.jsx";
import { store, hash } from "../utils.js";
import { TEAM } from "../team.js";

const ADMIN = "Admin";

// Administrators only. Public sign-up is disabled: the single first admin can be
// created once on this device, after that only existing admin accounts can sign in.
export default function AuthSheet({ onClose, onDone }) {
  const [users, setUsers] = useState(() => store.get("terra_users", []));
  const [setup, setSetup] = useState(() => !users.some((u) => u.role === ADMIN));
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const [photo, setPhoto] = useState(null);
  const [err, setErr] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const up = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
    setErr("");
  };

  const submit = async () => {
    const email = f.email.trim().toLowerCase();
    const name = f.name.trim();
    if (setup && name.length < 2) return setErr("Enter the administrator's full name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address.");
    if (setup && f.pw.length < 6) return setErr("Password must be at least 6 characters.");
    if (setup && f.pw !== f.pw2) return setErr("Passwords don't match.");
    if (!f.pw) return setErr("Enter your password.");
    setBusy(true);
    const users = store.get("terra_users", []);
    const h = await hash(f.pw);

    if (setup) {
      if (users.some((u) => u.email === email)) {
        setBusy(false);
        return setErr("An account with this email already exists.");
      }
      const u = { name, email, h, photo, since: Date.now(), role: ADMIN };
      store.set("terra_users", [...users, u]);
      onDone(u, true);
      return;
    }

    const found = users.find((x) => x.email === email && x.h === h);
    if (!found) {
      setBusy(false);
      return setErr("Wrong email or password.");
    }
    // Older accounts created before roles existed are upgraded only when their
    // email belongs to an active Admin member of the security team.
    const linkedAdmin = TEAM.some(
      (m) => m.role === ADMIN && m.active && m.email.toLowerCase() === email
    );
    let acct = found;
    if (acct.role !== ADMIN && linkedAdmin) {
      acct = { ...found, role: ADMIN };
      store.set("terra_users", users.map((x) => (x.email === email ? acct : x)));
    }
    if (acct.role !== ADMIN) {
      setBusy(false);
      return setErr("This account is not an administrator. Only administrator accounts can sign in.");
    }
    onDone(acct, false);
  };

  return (
    <Sheet
      k={setup ? "First administrator" : "Administrators only"}
      title={setup ? "Create administrator" : "Log in"}
      sub={
        setup
          ? "No administrator account exists on this device yet. Create the one account that can sign in."
          : "Sign in with an administrator account. Public sign-up is disabled."
      }
      onClose={onClose}
    >
      {setup && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, margin: "18px 0 0" }}>
          <PhotoPick photo={photo} onPick={setPhoto} onError={setErr} />
          <span className="sub" style={{ margin: 0, fontSize: 12 }}>Administrator photo (optional)</span>
        </div>
      )}
      <div
        style={{ display: "flex", flexDirection: "column", gap: 12, margin: "16px 0 4px" }}
        onKeyDown={(e) => e.key === "Enter" && submit()}
      >
        {setup && <input className="fld" placeholder="Full name" autoComplete="name" value={f.name} onChange={up("name")} />}
        <input className="fld" type="email" placeholder="Email address" autoComplete="email" value={f.email} onChange={up("email")} />
        <div className="pwrow">
          <input
            className="fld"
            type={show ? "text" : "password"}
            placeholder="Password"
            autoComplete={setup ? "new-password" : "current-password"}
            value={f.pw}
            onChange={up("pw")}
          />
          <button className="lnk" type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
        </div>
        {setup && (
          <input
            className="fld"
            type={show ? "text" : "password"}
            placeholder="Confirm password"
            autoComplete="new-password"
            value={f.pw2}
            onChange={up("pw2")}
          />
        )}
      </div>
      {!err && setup && f.pw2 && f.pw !== f.pw2 && <p className="err">Passwords don't match.</p>}
      {err && <p className="err">{err}</p>}
      <button className="btn" style={{ marginTop: 18 }} disabled={busy} onClick={submit}>
        {setup ? "Create administrator" : "Log in"}
      </button>
      <p className="sub" style={{ textAlign: "center", marginTop: 16, fontSize: 11 }}>
        {setup
          ? "This one-time setup is only shown while no administrator account exists. New accounts cannot be created after it."
          : "No sign-up. Accounts are managed by an administrator; only administrator accounts can sign in."}
      </p>
    </Sheet>
  );
}
