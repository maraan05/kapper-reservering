import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'nl' | 'en';

interface Translations {
  brand: string;
  nav: {
    bookNow: string;
    switchToLight: string;
    switchToDark: string;
    languageLabel: string;
  };
  landing: {
    heroTitle: string;
    heroSubtitle: string;
    heroCta: string;
    heroImageAlt: string;
    galleryHeading: string;
    gallerySubtitle: string;
    galleryPlaceholderTag: string;
    galleryPlaceholderNote: string;
    galleryPrev: string;
    galleryNext: string;
    closeLightbox: string;
    locationHeading: string;
    openInMaps: string;
    footerLocationFallback: string;
    footerMapsLink: string;
    footerBarberLogin: string;
  };
  booking: {
    pageTitle: string;
    backToBackTip: string;
    loading: string;
    emptyTitle: string;
    emptyDescription: string;
    available: string;
    booked: string;
    openCount: (count: number) => string;
    allBookedForDay: string;
    refresh: string;
    sheetTitle: string;
    firstName: string;
    lastName: string;
    phone: string;
    note: string;
    noteOptional: string;
    notePlaceholder: string;
    confirmBooking: string;
    bookingInProgress: string;
    cancel: string;
    errRequired: string;
    errPhone: string;
    errSlotTaken: string;
    errSlotPast: string;
    errGeneric: string;
    successTitle: string;
    successSubtitle: string;
    addToCalendarHeading: string;
    addToGoogleCalendar: string;
    addToAppleCalendar: string;
    addToOutlook: string;
    cancelReminder: string;
    backHome: string;
  };
  admin: {
    loginTitle: string;
    loginSubtitle: string;
    email: string;
    password: string;
    signIn: string;
    signingIn: string;
    loginError: string;
    demoLoginHint: string;
    dashboardTitle: string;
    addSlots: string;
    signOut: string;
    summaryUpcoming: (open: number, booked: number) => string;
    filterUpcoming: string;
    filterPast: string;
    filterAll: string;
    statusAll: string;
    statusBooked: string;
    statusOpen: string;
    emptyAgenda: string;
    freeSlot: string;
    deleteSlot: string;
    callClient: string;
    whatsappClient: string;
    confirmFreeTitle: string;
    confirmFreeBody: (name: string, time: string) => string;
    confirmFreeAction: string;
    confirmDeleteTitle: string;
    confirmDeleteOpenBody: (time: string) => string;
    confirmDeleteBookedBody: (name: string, time: string) => string;
    confirmDeleteAction: string;
    addSheetTitle: string;
    datesLabel: string;
    todayShortcut: string;
    tomorrowShortcut: string;
    clearDates: string;
    prevMonth: string;
    nextMonth: string;
    existingSlotsHint: string;
    quickFillTitle: string;
    quickFillFrom: string;
    quickFillTo: string;
    quickFillDuration: string;
    quickFillBreak: string;
    quickFillApply: string;
    slotsLabel: string;
    startLabel: string;
    endLabel: string;
    addFirstSlot: string;
    addAnotherSlot: string;
    saveSlots: (count: number) => string;
    saving: string;
    errInvalidRange: string;
    errOverlapInForm: string;
    errOverlapInDb: string;
    errNoDates: string;
    errNoSlots: string;
    demoBanner: string;
    configMissingTitle: string;
    configMissingBody: string;
  };
}

const nl: Translations = {
  brand: "Andrea's Barbershop",
  nav: {
    bookNow: 'Afspraak maken',
    switchToLight: 'Schakel naar lichte modus',
    switchToDark: 'Schakel naar donkere modus',
    languageLabel: 'Taal kiezen',
  },
  landing: {
    heroTitle: "Strak geknipt in Andrea's studio.",
    heroSubtitle:
      'Plan in 30 seconden jouw knipbeurt. Geen account nodig: kies gelijk een datum en tijd.',
    heroCta: 'Afspraak maken',
    heroImageAlt: "Andrea's studio met kappersstoel, grote spiegel en hoge ramen",
    galleryHeading: 'Recent werk',
    gallerySubtitle: 'Een indruk van recente knipbeurten. Tik op een foto om te vergroten.',
    galleryPlaceholderTag: 'Binnenkort echte foto',
    galleryPlaceholderNote: 'Ruimte gereserveerd voor klantfoto’s van Andrea',
    galleryPrev: 'Vorige foto',
    galleryNext: 'Volgende foto',
    closeLightbox: 'Sluiten',
    locationHeading: 'Locatie',
    openInMaps: 'Open in Google Maps',
    footerLocationFallback: 'Knippen op afspraak',
    footerMapsLink: 'Route openen',
    footerBarberLogin: 'Kapper login',
  },
  booking: {
    pageTitle: 'Kies een moment',
    backToBackTip:
      'Vraagje van Andrea: kies bij voorkeur een timeslot direct voor of na een al bezette afspraak.',
    loading: 'Beschikbare tijden laden...',
    emptyTitle: 'Geen timeslots gevonden.',
    emptyDescription:
      'Andrea heeft op dit moment geen nieuwe timeslots opengezet. Kijk binnenkort nog eens, of neem contact met hem op.',
    available: 'Beschikbaar',
    booked: 'Bezet',
    openCount: (count) => (count === 1 ? '1 timeslot vrij' : `${count} timeslots vrij`),
    allBookedForDay: 'Alle tijden op deze dag zijn gereserveerd.',
    refresh: 'Vernieuwen',
    sheetTitle: 'Afspraak bevestigen',
    firstName: 'Voornaam',
    lastName: 'Achternaam',
    phone: 'Telefoonnummer',
    note: 'Opmerking',
    noteOptional: 'optioneel',
    notePlaceholder: 'Vragen of een bijzondere wens?',
    confirmBooking: 'Afspraak vastleggen',
    bookingInProgress: 'Bezig met vastleggen...',
    cancel: 'Annuleren',
    errRequired: 'Vul je voornaam, achternaam en telefoonnummer in.',
    errPhone: 'Vul een geldig telefoonnummer in (minimaal 6 cijfers).',
    errSlotTaken: 'Dit timeslot is net door iemand anders gekozen. Kies een ander moment.',
    errSlotPast: 'Dit timeslot is inmiddels verstreken. Kies een later moment.',
    errGeneric: 'Het vastleggen is niet gelukt. Probeer het opnieuw.',
    successTitle: 'Je afspraak staat',
    successSubtitle: 'Tot dan bij Andrea.',
    addToCalendarHeading: 'Zet in je agenda',
    addToGoogleCalendar: 'Google Calendar',
    addToAppleCalendar: 'Apple Calendar (.ics)',
    addToOutlook: 'Outlook',
    cancelReminder: 'Kun je toch niet? Laat het Andrea even weten.',
    backHome: 'Terug naar startpagina',
  },
  admin: {
    loginTitle: 'Kapper login',
    loginSubtitle: 'Log in om timeslots en afspraken te beheren.',
    email: 'E-mailadres',
    password: 'Wachtwoord',
    signIn: 'Inloggen',
    signingIn: 'Bezig met inloggen...',
    loginError: 'E-mailadres of wachtwoord klopt niet.',
    demoLoginHint: 'Demo-modus actief: vul een willekeurig e-mailadres en wachtwoord in om te testen.',
    dashboardTitle: "Andrea's Agenda",
    addSlots: 'Timeslots toevoegen',
    signOut: 'Uitloggen',
    summaryUpcoming: (open, booked) =>
      `Komend: ${booked} gereserveerd, ${open} vrij`,
    filterUpcoming: 'Komend',
    filterPast: 'Verleden',
    filterAll: 'Alles',
    statusAll: 'Alle',
    statusBooked: 'Gereserveerd',
    statusOpen: 'Vrij',
    emptyAgenda: 'Geen timeslots gevonden.',
    freeSlot: 'Vrijmaken',
    deleteSlot: 'Verwijderen',
    callClient: 'Bel',
    whatsappClient: 'WhatsApp',
    confirmFreeTitle: 'Timeslot vrijmaken?',
    confirmFreeBody: (name, time) =>
      `De reservering van ${name} (${time}) wordt verwijderd. Het timeslot komt direct weer vrij voor andere klanten.`,
    confirmFreeAction: 'Vrijmaken',
    confirmDeleteTitle: 'Timeslot verwijderen?',
    confirmDeleteOpenBody: (time) =>
      `Het vrije timeslot (${time}) wordt definitief verwijderd.`,
    confirmDeleteBookedBody: (name, time) =>
      `Let op: dit timeslot (${time}) is al gereserveerd door ${name}. Door te verwijderen verdwijnen zowel het timeslot als de afspraak.`,
    confirmDeleteAction: 'Verwijderen',
    addSheetTitle: 'Timeslots toevoegen',
    datesLabel: 'Datums',
    todayShortcut: 'Vandaag',
    tomorrowShortcut: 'Morgen',
    clearDates: 'Wis selectie',
    prevMonth: 'Vorige maand',
    nextMonth: 'Volgende maand',
    existingSlotsHint: 'Bevat al timeslots',
    quickFillTitle: 'Snel meerdere timeslots toevoegen',
    quickFillFrom: 'Van',
    quickFillTo: 'Tot',
    quickFillDuration: 'Duur per afspraak',
    quickFillBreak: 'Pauze',
    quickFillApply: 'Vul tijden in',
    slotsLabel: 'Timeslots per datum',
    startLabel: 'Start',
    endLabel: 'Eind',
    addFirstSlot: 'Timeslot toevoegen',
    addAnotherSlot: 'Nog een timeslot',
    saveSlots: (count) =>
      count === 0
        ? 'Opslaan'
        : count === 1
          ? 'Opslaan (1 timeslot)'
          : `Opslaan (${count} timeslots)`,
    saving: 'Bezig met opslaan...',
    errInvalidRange: 'Controleer de tijden: eindtijd moet na starttijd liggen (max 4 uur).',
    errOverlapInForm: 'Twee ingevulde timeslots overlappen met elkaar.',
    errOverlapInDb: 'Een of meer timeslots overlappen met een bestaand timeslot in je agenda.',
    errNoDates: 'Kies minimaal één datum.',
    errNoSlots: 'Voeg minimaal één timeslot toe.',
    demoBanner: 'Lokale voorbeeldmodus — Supabase is nog niet gekoppeld.',
    configMissingTitle: 'Supabase niet geconfigureerd',
    configMissingBody: 'Stel VITE_SUPABASE_URL en VITE_SUPABASE_PUBLISHABLE_KEY in.',
  },
};

const en: Translations = {
  brand: "Andrea's Barbershop",
  nav: {
    bookNow: 'Book now',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    languageLabel: 'Select language',
  },
  landing: {
    heroTitle: "Sharp cuts in Andrea's studio.",
    heroSubtitle:
      'Book your haircut in 30 seconds. No account needed: pick a date and time right away.',
    heroCta: 'Book an appointment',
    heroImageAlt: "Andrea's studio with a barber chair, large mirror and tall windows",
    galleryHeading: 'Recent work',
    gallerySubtitle: 'A look at recent cuts. Tap any photo to view larger.',
    galleryPlaceholderTag: 'Client photo coming soon',
    galleryPlaceholderNote: 'Reserved space for Andrea’s client photos',
    galleryPrev: 'Previous photo',
    galleryNext: 'Next photo',
    closeLightbox: 'Close',
    locationHeading: 'Location',
    openInMaps: 'Open in Google Maps',
    footerLocationFallback: 'Haircuts by appointment',
    footerMapsLink: 'Open directions',
    footerBarberLogin: 'Barber login',
  },
  booking: {
    pageTitle: 'Choose a time',
    backToBackTip:
      'Quick request from Andrea: please try to pick a timeslot right before or after an existing booking.',
    loading: 'Loading available times...',
    emptyTitle: 'No timeslots found.',
    emptyDescription:
      'Andrea hasn’t opened any new timeslots right now. Check back soon, or get in touch with him.',
    available: 'Available',
    booked: 'Booked',
    openCount: (count) => (count === 1 ? '1 timeslot open' : `${count} timeslots open`),
    allBookedForDay: 'All timeslots on this day are booked.',
    refresh: 'Refresh',
    sheetTitle: 'Confirm appointment',
    firstName: 'First name',
    lastName: 'Last name',
    phone: 'Phone number',
    note: 'Note',
    noteOptional: 'optional',
    notePlaceholder: 'Questions or a special request?',
    confirmBooking: 'Confirm booking',
    bookingInProgress: 'Confirming...',
    cancel: 'Cancel',
    errRequired: 'Enter your first name, last name, and phone number.',
    errPhone: 'Enter a valid phone number (at least 6 characters).',
    errSlotTaken: 'That timeslot was just taken by someone else. Pick another time.',
    errSlotPast: 'That timeslot has already passed. Pick a later time.',
    errGeneric: 'Could not complete your booking. Please try again.',
    successTitle: 'You’re booked',
    successSubtitle: 'See you at Andrea’s.',
    addToCalendarHeading: 'Add to your calendar',
    addToGoogleCalendar: 'Google Calendar',
    addToAppleCalendar: 'Apple Calendar (.ics)',
    addToOutlook: 'Outlook',
    cancelReminder: 'Need to cancel? Just send Andrea a message.',
    backHome: 'Back to homepage',
  },
  admin: {
    loginTitle: 'Barber sign in',
    loginSubtitle: 'Sign in to manage timeslots and bookings.',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    signingIn: 'Signing in...',
    loginError: 'Incorrect email or password.',
    demoLoginHint: 'Demo mode active: enter any email and password to preview the dashboard.',
    dashboardTitle: "Andrea's Agenda",
    addSlots: 'Add timeslots',
    signOut: 'Sign out',
    summaryUpcoming: (open, booked) =>
      `Upcoming: ${booked} booked, ${open} open`,
    filterUpcoming: 'Upcoming',
    filterPast: 'Past',
    filterAll: 'All',
    statusAll: 'All',
    statusBooked: 'Booked',
    statusOpen: 'Open',
    emptyAgenda: 'No timeslots found.',
    freeSlot: 'Free up',
    deleteSlot: 'Delete',
    callClient: 'Call',
    whatsappClient: 'WhatsApp',
    confirmFreeTitle: 'Free up this timeslot?',
    confirmFreeBody: (name, time) =>
      `The booking for ${name} (${time}) will be removed and the timeslot will immediately become available again.`,
    confirmFreeAction: 'Free up',
    confirmDeleteTitle: 'Delete this timeslot?',
    confirmDeleteOpenBody: (time) =>
      `The open timeslot (${time}) will be permanently removed.`,
    confirmDeleteBookedBody: (name, time) =>
      `Warning: this timeslot (${time}) is currently booked by ${name}. Deleting removes both the timeslot and the booking.`,
    confirmDeleteAction: 'Delete',
    addSheetTitle: 'Add timeslots',
    datesLabel: 'Dates',
    todayShortcut: 'Today',
    tomorrowShortcut: 'Tomorrow',
    clearDates: 'Clear',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    existingSlotsHint: 'Already has timeslots',
    quickFillTitle: 'Quickly add multiple timeslots',
    quickFillFrom: 'From',
    quickFillTo: 'To',
    quickFillDuration: 'Timeslot duration',
    quickFillBreak: 'Break',
    quickFillApply: 'Fill timeslots',
    slotsLabel: 'Timeslots per date',
    startLabel: 'Start',
    endLabel: 'End',
    addFirstSlot: 'Add timeslot',
    addAnotherSlot: 'Add another timeslot',
    saveSlots: (count) =>
      count === 0
        ? 'Save'
        : count === 1
          ? 'Save (1 timeslot)'
          : `Save (${count} timeslots)`,
    saving: 'Saving...',
    errInvalidRange: 'Check your times: end time must be after start time (max 4 hours).',
    errOverlapInForm: 'Two entered timeslots overlap each other.',
    errOverlapInDb: 'One or more timeslots overlap with an existing timeslot in your schedule.',
    errNoDates: 'Select at least one date.',
    errNoSlots: 'Add at least one timeslot.',
    demoBanner: 'Local preview mode — Supabase is not connected yet.',
    configMissingTitle: 'Supabase not configured',
    configMissingBody: 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.',
  },
};

const DICTIONARIES: Record<Lang, Translations> = { nl, en };
const STORAGE_KEY = 'andrea-lang';

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function readStoredLang(): Lang {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'nl' || val === 'en') return val;
  } catch {
    // Ignore storage errors
  }
  return 'nl';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function setLang(next: Lang) {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <I18nContext.Provider value={{ lang, setLang, t: DICTIONARIES[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
