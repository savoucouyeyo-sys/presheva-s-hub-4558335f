export function AgbContent() {
  return (
    <>
      <h3 className="font-semibold text-base">§ 1 Geltungsbereich</h3>
      <p>Diese Allgemeinen Geschäftsbedingungen gelten für alle Geschäftsbeziehungen zwischen der Bank und dem Kunden im Rahmen von Tagesgeld- und Festgeldkonten.</p>

      <h3 className="font-semibold text-base">§ 2 Vertragsschluss</h3>
      <p>Der Vertrag kommt durch die Annahme des Antrags durch die Bank nach erfolgreicher Identifikation und Bonitätsprüfung zustande. Die Bank ist berechtigt, einen Antrag ohne Angabe von Gründen abzulehnen.</p>

      <h3 className="font-semibold text-base">§ 3 Verzinsung</h3>
      <p>Die Verzinsung erfolgt zu den im Preis- und Leistungsverzeichnis genannten Konditionen. Beim Tagesgeld ist der Zinssatz variabel und wird taggenau berechnet. Beim Festgeld gilt der zum Zeitpunkt der Anlage vereinbarte feste Zinssatz für die gesamte Laufzeit.</p>

      <h3 className="font-semibold text-base">§ 4 Verfügung über Guthaben</h3>
      <p>Tagesgeldguthaben kann jederzeit auf das Referenzkonto überwiesen werden. Festgeldguthaben steht erst zum Ende der vereinbarten Laufzeit zur Verfügung. Eine vorzeitige Auflösung ist nur in Härtefällen und gegen Zinsabschlag möglich.</p>

      <h3 className="font-semibold text-base">§ 5 Kontoführung</h3>
      <p>Die Kontoführung ist kostenlos. Auszüge werden elektronisch im Online-Banking bereitgestellt.</p>

      <h3 className="font-semibold text-base">§ 6 Steuern</h3>
      <p>Kapitalerträge werden brutto = netto ausgezahlt; BNP Paribas behält in Frankreich keine Quellensteuer ein. Steuerlich in Deutschland ansässige Anleger geben die Erträge in der Anlage KAP an.</p>

      <h3 className="font-semibold text-base">§ 7 Kündigung</h3>
      <p>Der Tagesgeldvertrag kann von beiden Seiten jederzeit ohne Einhaltung einer Frist gekündigt werden. Festgeldverträge enden automatisch mit Ablauf der Laufzeit.</p>

      <h3 className="font-semibold text-base">§ 8 Einlagensicherung</h3>
      <p>Einlagen sind über den französischen Einlagensicherungsfonds <strong>Fonds de Garantie des Dépôts et de Résolution (FGDR)</strong> bis zu 100.000 € pro Einleger geschützt.</p>

      <h3 className="font-semibold text-base">§ 9 Änderungen der AGB</h3>
      <p>Änderungen werden dem Kunden mindestens zwei Monate vor Inkrafttreten in Textform mitgeteilt. Schweigt der Kunde, gelten die Änderungen als genehmigt.</p>
    </>
  );
}

export function PriceListContent() {
  return (
    <>
      <h3 className="font-semibold text-base">Preis- und Leistungsverzeichnis</h3>
      <p>Stand: aktuelle Konditionen für Privat- und Geschäftskunden. Wir verzichten bewusst auf Gebühren, wo immer es möglich ist.</p>

      <h4 className="font-semibold">Kontoführung</h4>
      <ul className="list-disc pl-5 space-y-1">
        <li>Tagesgeldkonto: <strong>kostenlos</strong></li>
        <li>Festgeldkonto: <strong>kostenlos</strong></li>
        <li>Online-Banking: <strong>kostenlos</strong></li>
        <li>Mobile-App (iOS/Android): <strong>kostenlos</strong></li>
        <li>Gemeinschaftskonto: <strong>kostenlos</strong></li>
        <li>Geschäftskonto: <strong>kostenlos</strong></li>
      </ul>

      <h4 className="font-semibold">Zahlungsverkehr</h4>
      <ul className="list-disc pl-5 space-y-1">
        <li>SEPA-Überweisung (online): <strong>kostenlos</strong></li>
        <li>SEPA-Echtzeitüberweisung: <strong>kostenlos</strong></li>
        <li>SEPA-Lastschrift: <strong>kostenlos</strong></li>
        <li>Dauerauftrag einrichten/ändern/löschen: <strong>kostenlos</strong></li>
        <li>Auslandsüberweisung innerhalb EU (in EUR): <strong>kostenlos</strong></li>
        <li>Rückbuchung mangels Deckung: 3,00 €</li>
      </ul>

      <h4 className="font-semibold">Karten (optional)</h4>
      <ul className="list-disc pl-5 space-y-1">
        <li>girocard: <strong>kostenlos</strong></li>
        <li>Debitkarte Visa/Mastercard: <strong>kostenlos</strong></li>
        <li>Bargeldabhebung in der Eurozone: <strong>kostenlos</strong></li>
        <li>Bargeldabhebung weltweit (Fremdwährung): 1,5 % vom Umsatz</li>
        <li>Ersatzkarte bei Verlust/Diebstahl: <strong>kostenlos</strong></li>
        <li>Kartensperrung: <strong>kostenlos</strong></li>
      </ul>

      <h4 className="font-semibold">Kontoauszüge & Dokumente</h4>
      <ul className="list-disc pl-5 space-y-1">
        <li>Elektronischer Kontoauszug (PDF): <strong>kostenlos</strong></li>
        <li>Jahressteuerbescheinigung: <strong>kostenlos</strong></li>
        <li>Erträgnisaufstellung: <strong>kostenlos</strong></li>
        <li>Verlustbescheinigung: <strong>kostenlos</strong></li>
        <li>Postversand auf Wunsch: 1,00 € pro Stück</li>
      </ul>

      <h4 className="font-semibold">Sonstige Leistungen</h4>
      <ul className="list-disc pl-5 space-y-1">
        <li>Freistellungsauftrag erteilen/ändern: <strong>kostenlos</strong></li>
        <li>Adress- bzw. Datenänderung: <strong>kostenlos</strong></li>
        <li>Kontoschließung: <strong>kostenlos</strong></li>
        <li>Erteilung einer Kontovollmacht: <strong>kostenlos</strong></li>
        <li>Nachforschungsauftrag (selbstverschuldet): 15,00 €</li>
      </ul>

      <p className="text-xs text-muted-foreground mt-4">
        Anlagezinsen (Tagesgeld/Festgeld) finden Sie in der gesonderten Konditionsübersicht. Änderungen vorbehalten. Maßgeblich sind die jeweils aktuellen Konditionen zum Zeitpunkt des Vertragsschlusses.
      </p>
    </>
  );
}

export function PrivacyContent() {
  return (
    <>
      <h3 className="font-semibold text-base">Datenschutzerklärung</h3>
      <p>Wir verarbeiten Ihre personenbezogenen Daten ausschließlich auf Grundlage der gesetzlichen Bestimmungen (RGPD/DSGVO, Code monétaire et financier, Loi Informatique et Libertés).</p>

      <h4 className="font-semibold">Verantwortlicher</h4>
      <p>BNP Paribas S.A., 16 boulevard des Italiens, 75009 Paris, Frankreich, ist als Anbieter dieses Onlineangebots für die Verarbeitung Ihrer personenbezogenen Daten verantwortlich.</p>

      <h4 className="font-semibold">Zwecke der Verarbeitung</h4>
      <ul className="list-disc pl-5 space-y-1">
        <li>Eröffnung und Führung des Kontos</li>
        <li>Identitätsprüfung sowie Bonitäts- und Risikoanalysen</li>
        <li>Erfüllung gesetzlicher Pflichten (Code monétaire et financier, LCB-FT, FATCA/CRS)</li>
        <li>Betrugsprävention und Geldwäschebekämpfung</li>
        <li>Kommunikation mit Ihnen</li>
      </ul>

      <h4 className="font-semibold">Empfänger</h4>
      <p>Daten werden an Identitätsdienstleister, Aufsichtsbehörden (ACPR, AMF, Banque de France), Steuerbehörden sowie verbundene Unternehmen der BNP Paribas Gruppe weitergegeben, soweit gesetzlich vorgeschrieben.</p>

      <h4 className="font-semibold">Speicherdauer</h4>
      <p>Personenbezogene Daten werden für die Dauer der Geschäftsbeziehung sowie für die gesetzlichen Aufbewahrungsfristen (in der Regel 10 Jahre) gespeichert.</p>

      <h4 className="font-semibold">Ihre Rechte</h4>
      <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Beschwerden können bei der französischen Datenschutzbehörde <strong>CNIL</strong> (Commission Nationale de l'Informatique et des Libertés, 3 Place de Fontenoy, 75007 Paris) eingereicht werden.</p>

      <h4 className="font-semibold">Datensicherheit</h4>
      <p>Wir verwenden TLS-Verschlüsselung und moderne Sicherheitsstandards zum Schutz Ihrer Daten.</p>
    </>
  );
}

export function WithdrawalContent() {
  return (
    <>
      <h3 className="font-semibold text-base">Widerrufsbelehrung</h3>

      <h4 className="font-semibold">Widerrufsrecht</h4>
      <p>Sie haben das Recht, binnen 14 Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt 14 Tage ab dem Tag des Vertragsschlusses.</p>

      <p>Um Ihr Widerrufsrecht auszuüben, müssen Sie uns mittels einer eindeutigen Erklärung (z. B. per Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren.</p>

      <h4 className="font-semibold">Folgen des Widerrufs</h4>
      <p>Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, unverzüglich und spätestens binnen 14 Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf bei uns eingegangen ist.</p>

      <p>Für die Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart.</p>

      <h4 className="font-semibold">Besonderheiten beim Festgeld</h4>
      <p>Bei Festgeldverträgen erlischt das Widerrufsrecht vorzeitig, wenn der Vertrag von beiden Seiten auf Ihren ausdrücklichen Wunsch vollständig erfüllt worden ist, bevor Sie Ihr Widerrufsrecht ausgeübt haben.</p>

      <h4 className="font-semibold">Muster-Widerrufsformular</h4>
      <p>An [Bank-Adresse]: Hiermit widerrufe(n) ich/wir den von mir/uns abgeschlossenen Vertrag über die Eröffnung des folgenden Kontos: [Kontonummer]. Datum, Name, Unterschrift.</p>
    </>
  );
}
