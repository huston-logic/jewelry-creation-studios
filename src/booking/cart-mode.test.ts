import assert from "node:assert/strict";
import { test } from "node:test";
import booking from "../content/booking.json" with { type: "json" };

// The live file on purpose, on an owner's branch too. Both services are free to book by themselves: only `cart` makes /book take money,
// and the validator lets a site do without it, so nothing else would notice it going. No ability an owner has takes it away.
test("this site books from the cart: booking.json names a live service for rings with stones and one for rings without", () => {
  const { cart, services } = booking as { cart?: { withStones?: string; withoutStones?: string }; services: { id: string; status: string }[] };
  assert.ok(cart, "src/content/booking.json has no \"cart\", so /book would take bookings without taking the workshop fees");
  for (const id of [cart.withStones, cart.withoutStones]) assert.ok(services.some((service) => service.id === id && service.status === "live"), `cart names "${id}", which is no live service`);
});
