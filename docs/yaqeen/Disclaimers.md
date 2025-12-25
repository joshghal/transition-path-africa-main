// src/components/Disclaimers.tsx
// Reusable disclaimer components for LMA Lens

import React from 'react';

/**
 * Main prototype disclaimer - use at top of every page/artifact
 */
export function PrototypeDisclaimer() {
  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded">
      <div className="flex items-start">
        <span className="text-2xl mr-3">⚠️</span>
        <div className="flex-1">
          <h3 className="font-bold text-yellow-900 mb-1">Prototype Disclaimer</h3>
          <p className="text-sm text-yellow-800 leading-relaxed">
            This is a proof-of-concept tool for educational purposes. 
            Results should be verified by qualified legal counsel. 
            Not intended as legal advice.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Jurisdiction scope disclaimer - use in analysis results
 */
export function JurisdictionDisclaimer() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
      <p className="text-sm text-blue-800">
        <strong>📍 Jurisdiction:</strong> This analysis assumes English law governs. 
        Results may not apply to other jurisdictions.
      </p>
    </div>
  );
}

/**
 * Exploit ethical use disclaimer - use in exploit scenarios
 */
export function ExploitDisclaimer() {
  return (
    <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4 rounded">
      <div className="flex items-start">
        <span className="text-2xl mr-3">🛡️</span>
        <div className="flex-1">
          <h4 className="font-bold text-red-900 mb-1">For Defensive Analysis Only</h4>
          <p className="text-sm text-red-800 leading-relaxed">
            This exploit scenario shows how opposing counsel might attack this provision. 
            Use this to strengthen your position before signing. Not intended to facilitate 
            contract manipulation or bad-faith conduct.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Synthetic case warning - use when displaying synthetic citations
 */
export function SyntheticCaseWarning() {
  return (
    <div className="bg-gray-50 border border-gray-300 rounded p-3 mb-4">
      <p className="text-xs text-gray-700 leading-relaxed">
        <strong>ℹ️ Note:</strong> This prototype uses a mix of real and synthetic legal 
        precedents for demonstration purposes. Synthetic cases are clearly marked. 
        Production version would use verified case law exclusively.
      </p>
    </div>
  );
}

/**
 * Export warning - use before export actions
 */
export function ExportDisclaimer() {
  return (
    <div className="bg-orange-50 border border-orange-300 rounded p-3 mb-4">
      <p className="text-sm text-orange-800">
        <strong>⚠️ Before exporting:</strong> This AI-generated analysis should be reviewed 
        by qualified legal professionals before use in any professional or legal context.
      </p>
    </div>
  );
}

/**
 * Inline synthetic case badge - use next to individual citations
 */
export function SyntheticBadge() {
  return (
    <span 
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 ml-2"
      title="This is a synthetic case created for demonstration purposes"
    >
      DEMO
    </span>
  );
}

/**
 * Loading disclaimer - use during analysis
 */
export function AnalysisInProgressDisclaimer() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
      <p className="text-sm text-blue-800">
        Analyzing contract with AI-powered legal grounding. 
        This may take 10-20 seconds depending on document complexity.
      </p>
    </div>
  );
}

/**
 * Confidence level indicator - use for uncertain results
 */
export function ConfidenceIndicator({ level }: { level: 'high' | 'medium' | 'low' }) {
  const config = {
    high: {
      color: 'text-green-700 bg-green-50 border-green-200',
      icon: '✓',
      text: 'High confidence - Multiple verified sources'
    },
    medium: {
      color: 'text-yellow-700 bg-yellow-50 border-yellow-200',
      icon: '⚠',
      text: 'Medium confidence - Limited sources or emerging precedent'
    },
    low: {
      color: 'text-orange-700 bg-orange-50 border-orange-200',
      icon: '!',
      text: 'Low confidence - Uncertain or conflicting sources'
    }
  };

  const { color, icon, text } = config[level];

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded border text-xs ${color}`}>
      <span className="font-bold">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

/**
 * Full disclaimer footer - use at bottom of exported reports
 */
export function ExportedReportFooter({ 
  generatedDate,
  jurisdiction = 'English Law'
}: { 
  generatedDate: string;
  jurisdiction?: string;
}) {
  return (
    <div className="border-t-2 border-gray-300 mt-8 pt-4 text-xs text-gray-600 space-y-2">
      <p>
        <strong>Generated:</strong> {new Date(generatedDate).toLocaleString()}
      </p>
      <p>
        <strong>Jurisdiction:</strong> {jurisdiction}
      </p>
      <div className="bg-gray-50 border border-gray-200 rounded p-3 mt-3">
        <p className="font-bold mb-2">IMPORTANT DISCLAIMER</p>
        <p className="mb-2">
          This analysis is generated by LMA Lens, an AI-powered contract analysis tool,
          and is provided for informational purposes only. It should not be relied upon
          as legal advice.
        </p>
        <p className="mb-2">
          All results should be reviewed by qualified legal professionals before use in 
          any professional, legal, or commercial context. The tool is a proof-of-concept 
          prototype and may contain errors or omissions.
        </p>
        <p className="mb-2">
          Case citations have been verified where possible, but users should independently 
          confirm all legal authorities. Some precedents may be synthetic and created for 
          demonstration purposes (clearly marked as such).
        </p>
        <p>
          By using this analysis, you acknowledge that neither the tool nor its creators 
          assume any liability for decisions made based on this information.
        </p>
      </div>
    </div>
  );
}

/**
 * Quick disclaimer text for JSON exports
 */
export const JSON_EXPORT_DISCLAIMER = `
IMPORTANT DISCLAIMER:
This analysis is AI-generated by LMA Lens (proof-of-concept prototype) and should be
reviewed by qualified legal professionals. Not intended as legal advice. Some case
citations may be synthetic for demonstration purposes. Assumes English law governs.
Generated: ${new Date().toISOString()}
`.trim();

/**
 * Example usage in RoastReport component
 */
export function ExampleUsage() {
  return (
    <div className="p-6">
      {/* At top of report */}
      <PrototypeDisclaimer />
      <JurisdictionDisclaimer />
      
      {/* During analysis */}
      <AnalysisInProgressDisclaimer />
      
      {/* In results */}
      <SyntheticCaseWarning />
      
      {/* Before export */}
      <ExportDisclaimer />
      
      {/* With individual issues */}
      <div className="border rounded p-4">
        <h3>Issue Found</h3>
        <p>Circular definition detected...</p>
        <div className="mt-2">
          <ConfidenceIndicator level="high" />
        </div>
        <div className="mt-2">
          <span>See Henderson v. Global Credit (2019)</span>
          <SyntheticBadge />
        </div>
      </div>
      
      {/* In exported reports */}
      <ExportedReportFooter 
        generatedDate={new Date().toISOString()}
        jurisdiction="English Law"
      />
    </div>
  );
}

/**
 * Utility function to add disclaimer to JSON exports
 */
export function addDisclaimerToExport(data: any) {
  return {
    disclaimer: JSON_EXPORT_DISCLAIMER,
    jurisdiction: 'English Law',
    generated: new Date().toISOString(),
    prototype_warning: 'This is a proof-of-concept tool. Results should be verified by legal counsel.',
    ...data
  };
}