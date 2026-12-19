import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PageHead } from "@/components/site/PageHead";
import { Btn } from "@/components/site/Btn";
import { SuccessPanel } from "@/components/site/form";
import { useShop } from "@/lib/shop";
import { getOrderStatus } from "@/lib/payment-fns";

export const Route = createFileRoute("/payment-success")({
  validateSearch: (search) => ({ order: typeof search.order === "string" ? search.order.slice(0, 60) : "" }),
  head: () => ({ meta: [{ title: "Payment | OffshoreRecruit" }, { name: "robots", content: "noindex" }] }),
  component: PaymentSuccess,
});

function PaymentSuccess() {
  const { order } = Route.useSearch();
  const { cart } = useShop();
  const check = useServerFn(getOrderStatus);
  const [state, setState] = useState({ loading: Boolean(order), found: false, status: "", paymentStatus: "" });

  useEffect(() => {
    cart.clear();
    if (!order) return undefined;
    let stop = false;
    let tries = 0;
    const poll = async () => {
      try {
        const result = await check({ data: { reference: order } });
        if (stop) return;
        setState({ loading: false, found: Boolean(result?.found), status: result?.status || "", paymentStatus: result?.paymentStatus || "" });
        // The payment network confirms in the background; look again for a few minutes.
        if (result?.status !== "paid" && tries < 20) {
          tries += 1;
          setTimeout(poll, 15000);
        }
      } catch {
        if (!stop) setState((prev) => ({ ...prev, loading: false }));
      }
    };
    poll();
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  const paid = state.status === "paid";

  return (
    <>
      <PageHead label="Payment" title={paid ? "Payment received" : "Thank you for your payment"} />
      <section className="page max-w-2xl py-14 md:py-20">
        <SuccessPanel title={paid ? "Confirmed" : "Confirming your payment"}>
          {order && (
            <p>
              Order reference: <strong className="font-mono text-foreground">{order}</strong>
            </p>
          )}
          {paid ? (
            <p className="mt-3">Your payment is confirmed. We will email you the next steps for your service.</p>
          ) : (
            <p className="mt-3">
              Crypto payments need a few network confirmations, usually a few minutes. This page updates by itself, and we email you as soon as it is confirmed.
              {state.paymentStatus ? ` Current status: ${state.paymentStatus}.` : ""}
            </p>
          )}
        </SuccessPanel>
        <div className="mt-6 flex flex-wrap gap-3">
          <Btn to="/certification" variant="outline">
            Browse courses
          </Btn>
          <Btn to="/contact" variant="quiet">
            Contact us
          </Btn>
        </div>
      </section>
    </>
  );
}
