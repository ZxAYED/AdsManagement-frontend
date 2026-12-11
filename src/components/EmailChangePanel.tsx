import { useState, type FormEvent } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { baseApi } from "@/store/api/baseApi";
import { logout } from "@/store/Slices/AuthSlice/authSlice";
import { useRequestEmailChangeMutation, useConfirmEmailChangeMutation } from "@/store/api/User/useApi";

export default function EmailChangePanel() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [issued, setIssued] = useState(false);
  const [message, setMessage] = useState("");
  const [request, requestState] = useRequestEmailChangeMutation();
  const [confirm, confirmState] = useConfirmEmailChangeMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (issued) {
      try {
        await confirm({ code: code.trim() }).unwrap();
      } catch {
        setMessage("The change could not be completed. Check the code or request a new one.");
        return;
      }
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      navigate("/login", { replace: true, state: { emailChanged: true } });
    } else {
      try {
        await request({ email, currentPassword: password }).unwrap();
        setIssued(true);
        setMessage("Check your new email address for a verification code.");
      } catch {
        setMessage("Could not send a code. Check your current password and try again in a minute.");
      } finally {
        setPassword("");
      }
    }
  }

  return (
    <form aria-label="Change email" onSubmit={submit} className="mt-8 space-y-3 w-full">
      <h2 className="text-lg font-semibold">Change email</h2>
      {!issued ? (
        <>
          <label className="block">New email <input className="border rounded p-2" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label className="block">Current password <input className="border rounded p-2" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
        </>
      ) : (
        <label className="block">Verification code <input className="border rounded p-2" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value)} required /></label>
      )}
      <button className="border rounded px-3 py-2" type="submit" disabled={requestState.isLoading || confirmState.isLoading}>
        {issued ? "Confirm new email" : "Send verification code"}
      </button>
      {issued && <button className="ml-3 underline" type="button" disabled={confirmState.isLoading} onClick={() => { setIssued(false); setCode(""); setMessage(""); }}>Request another code</button>}
      <p role="status">{message}</p>
    </form>
  );
}
