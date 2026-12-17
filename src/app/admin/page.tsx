"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Dna, LockKeyhole } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter(); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try { const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); router.replace("/admin/overview"); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }
  return <main className="grid-bg" style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:22}}><section className="card" style={{width:"min(440px,100%)",padding:32}}><Link href="/" className="brand"><span className="brand-mark"><Dna size={21}/></span><span><strong>ANJANA&apos;S</strong><small>PORTFOLIO · OWNER ACCESS</small></span></Link><h1 className="display" style={{fontSize:34,margin:"34px 0 7px"}}>Administrator sign in</h1><p style={{color:"var(--muted)",fontSize:13}}>Private access for the portfolio owner.</p><form className="form" onSubmit={submit} style={{marginTop:24}}><label>Email<input name="email" type="email" autoComplete="username" required maxLength={254}/></label><label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={200}/></label><button className="btn btn-primary" disabled={busy}><LockKeyhole size={15}/>{busy?"Verifying…":"Sign in securely"}</button>{error&&<p role="alert" style={{color:"#ff9b9b",fontSize:12}}>{error}</p>}</form><p style={{color:"var(--muted)",fontSize:11,marginTop:22}}>No public registration. Initial owner access is created with the private admin initialization command.</p></section></main>;
}
