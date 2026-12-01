"use client";
import { Button } from "@/components/ui/button";
import { useContactPhone } from "./site-content";

/** "Gọi <number>" button for server-rendered pages; follows the rotating advisor number. */
export function CallButton({
  variant = "secondary",
}: {
  variant?: "primary" | "secondary" | "light";
}) {
  const { phone, href } = useContactPhone();
  return (
    <Button href={href} variant={variant} icon="phone">
      Gọi {phone}
    </Button>
  );
}
