import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { PhoneFrame } from "@/components/shared/phone-frame";
import { PauseCard } from "@/components/shared/pause-card";
import { KenoMark } from "@/components/shared/keno-mark";
import { TrafficLight } from "@/components/shared/traffic-light";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { RiskBadge } from "@/components/shield/risk-badge";
import { StepUpModal } from "@/components/shield/step-up-modal";
import frMessages from "@/messages/fr.json";

function renderWithIntl(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="fr" messages={frMessages}>
      {ui}
    </NextIntlClientProvider>,
  );
}

describe("Shared & Shield UI Components", () => {
  it("renders TrafficLight for SAFE, SUSPICIOUS, and DANGEROUS states", () => {
    const labels = {
      safe: "Sécurisé",
      suspicious: "Suspect",
      dangerous: "Dangereux",
    };

    const { rerender } = render(
      <TrafficLight state="SAFE" labels={labels} />,
    );
    expect(screen.getByText("Sécurisé")).toBeInTheDocument();

    rerender(<TrafficLight state="SUSPICIOUS" labels={labels} />);
    expect(screen.getByText("Suspect")).toBeInTheDocument();

    rerender(<TrafficLight state="DANGEROUS" labels={labels} />);
    expect(screen.getByText("Dangereux")).toBeInTheDocument();
  });

  it("renders RiskBadge with icon + accessible label", () => {
    render(
      <RiskBadge level="DANGEROUS" label="Dangereux" />,
    );
    expect(screen.getByText("Dangereux")).toBeInTheDocument();
  });

  it("renders ReflexPanel with STOP, VERIFY, REPORT and mandatory notices", () => {
    renderWithIntl(
      <ReflexPanel
        officialContactUrl="https://banque-demo.example/contact"
        showMandatoryNotices
      />,
    );
    expect(screen.getByText("Arrêter")).toBeInTheDocument();
    expect(screen.getByText("Vérifier")).toBeInTheDocument();
    expect(screen.getByText("Signaler")).toBeInTheDocument();
    expect(
      screen.getByText(/L'IA apporte une aide à la vigilance/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/La banque ne vous demandera jamais votre code confidentiel/i),
    ).toBeInTheDocument();
  });

  it("renders PhoneFrame with title, badge, and inner content", () => {
    render(
      <PhoneFrame title="Banque Démo" badgeText="Simulation">
        <p>Contenu du téléphone</p>
      </PhoneFrame>,
    );
    expect(screen.getByText("Banque Démo")).toBeInTheDocument();
    expect(screen.getByText("Simulation")).toBeInTheDocument();
    expect(screen.getByText("Contenu du téléphone")).toBeInTheDocument();
  });

  it("renders KenoMark and PauseCard with locked continue during DANGEROUS countdown", () => {
    const onCancel = vi.fn();
    renderWithIntl(
      <div>
        <KenoMark showWordmark />
        <PauseCard
          riskLevel="DANGEROUS"
          riskLabel="Dangereux"
          title="Virement inhabituel détecté"
          summary="Prenez 60 secondes avant de valider."
          countdownSeconds={60}
          clues={["Nouveau bénéficiaire", "Appel en cours"]}
          onCancel={onCancel}
          onContinue={() => {}}
        />
      </div>,
    );
    expect(screen.getByText("Keno")).toBeInTheDocument();
    expect(screen.getByText("Virement inhabituel détecté")).toBeInTheDocument();
    expect(screen.getByText("60s")).toBeInTheDocument();
    const continueBtn = screen.getByRole("button", { name: /Je continue/i });
    expect(continueBtn).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: /J'annule/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("runs StepUpModal Face ID + Digital Fingerprint simulation cleanly", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(
          JSON.stringify({
            ok: true,
            outcome: "VERIFIED",
            trusted: true,
            securityScore: 86,
          }),
          { status: 200 },
        ),
      );

    const onComplete = vi.fn();
    renderWithIntl(
      <StepUpModal
        open={true}
        onOpenChange={() => {}}
        onComplete={onComplete}
      />,
    );

    const scanBtn = screen.getByRole("button", {
      name: /Lancer la vérification Face ID/i,
    });
    fireEvent.click(scanBtn);

    const verifyBtn = await screen.findByRole(
      "button",
      { name: /Valider la double vérification/i },
      { timeout: 3000 },
    );
    fireEvent.click(verifyBtn);

    await waitFor(
      () => {
        expect(onComplete).toHaveBeenCalledWith(
          expect.objectContaining({
            outcome: "VERIFIED",
            trusted: true,
          }),
        );
      },
      { timeout: 3000 },
    );

    fetchSpy.mockRestore();
  });
});
