"use client";
import { useEffect } from "react";

// The registration form is long, and the list would open scrolled past what is shown at the top.
export default function ScrollTop() {
  useEffect(() => { window.scrollTo(0, 0); }, []); // the braces matter: newer browsers return a promise here
  return null;
}
