import React from "react";
import { auth } from "@/auth";
import { CompetitionLanding } from "@/components/landing/CompetitionLanding";

export default async function LandingPage() {
  const session = await auth();
  return <CompetitionLanding isSignedIn={Boolean(session?.user)} />;
}
