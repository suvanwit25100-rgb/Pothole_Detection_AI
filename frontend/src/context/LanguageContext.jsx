import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

const translations = {
    en: {
        // Sidebar
        dashboard: "Overview Dashboard",
        analyzer: "Detection Analyzer",
        complaints: "Complaints Log",
        risk: "Risk Heatmap",
        notifications: "Notifications",
        settings: "System Settings",
        administration: "Administration",
        admin_dashboard: "Admin Dashboard",
        user_mgmt: "User Management",
        geo_intel: "Geospatial Intel Map",
        grievance_console: "Grievance Console",
        
        // General
        sign_out: "Sign Out",
        system_status: "System Status",
        apis_operational: "All APIs operational.",
        portal_sync: "PG Portal sync active.",
        
        // Dashboard
        dashboard_title: "Overview Dashboard",
        dashboard_subtitle: "Real-time telemetry from automated inspection drones.",
        download_report: "Download Incident Report (PDF)",
        total_detections: "Total Detections",
        high_severity: "High Severity",
        awaiting_repair: "Awaiting Repair",
        resolved_30d: "Resolved (30d)",
        live_heatmap: "Live Highway Heatmap",
        recent_detections: "Recent Detections",
        incident_id: "Incident ID",
        location: "Location",
        severity: "Severity",
        no_detections: "No detections recorded yet.",
        
        // General
        grievance_log: "Grievance Log",
        grievance_subtitle: "Official record of detected anomalies and repair lifecycles.",
        ticket_id: "Ticket ID",
        date_filed: "Date Filed",
        location_road: "Location / Road Name",
        severity: "Severity",
        reports_merged: "Reports Merged",
        status: "Status",
        action: "Action"
    },
    hi: {
        // Sidebar
        dashboard: "अवलोकन डैशबोर्ड",
        analyzer: "डिटेक्शन एनालाइज़र",
        complaints: "शिकायत लॉग",
        risk: "जोखिम हीटमैप",
        notifications: "सूचनाएं",
        settings: "सिस्टम सेटिंग्स",
        administration: "प्रशासन",
        admin_dashboard: "एडमिन डैशबोर्ड",
        user_mgmt: "उपयोगकर्ता प्रबंधन",
        geo_intel: "जियोस्पेशियल इंटेलिजेंस मैप",
        grievance_console: "शिकायत कंसोल",
        
        // General
        sign_out: "साइन आउट",
        system_status: "सिस्टम स्थिति",
        apis_operational: "सभी API कार्यरत हैं।",
        portal_sync: "PG पोर्टल सिंक सक्रिय है।",
        
        // Dashboard
        dashboard_title: "अवलोकन डैशबोर्ड",
        dashboard_subtitle: "स्वचालित निरीक्षण ड्रोन से रीयल-टाइम डेटा।",
        download_report: "इंसिडेंट रिपोर्ट डाउनलोड करें (PDF)",
        total_detections: "कुल पहचान",
        high_severity: "उच्च गंभीरता",
        awaiting_repair: "मरम्मत की प्रतीक्षा",
        resolved_30d: "समाधान (30 दिन)",
        live_heatmap: "लाइव हाईवे हीटमैप",
        recent_detections: "हाल की पहचान",
        incident_id: "इंसिडेंट आईडी",
        location: "स्थान",
        severity: "गंभीरता",
        no_detections: "अभी तक कोई पहचान दर्ज नहीं की गई है।",
        
        // Notifications Page
        grievance_log: "शिकायत लॉग",
        grievance_subtitle: "पाए गए विसंगतियों और मरम्मत जीवनचक्र का आधिकारिक रिकॉर्ड।",
        ticket_id: "टिकट आईडी",
        date_filed: "दर्ज तिथि",
        location_road: "स्थान / सड़क का नाम",
        severity: "गंभीरता",
        reports_merged: "मर्ज की गई रिपोर्ट",
        status: "स्थिति",
        action: "कार्रवाई"
    }
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(localStorage.getItem('language') || 'en');

    const toggleLanguage = () => {
        const newLang = language === 'en' ? 'hi' : 'en';
        setLanguage(newLang);
        localStorage.setItem('language', newLang);
    };

    const t = (key) => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
