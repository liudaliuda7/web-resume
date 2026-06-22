import React from 'react';
import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { PaginationResult, PlacedAtom, TypographyConfig, DEFAULT_TYPOGRAPHY } from '@/lib/typesetting/types';
import { TemplateConfig } from '@/types/template';
import { ResumeBlock, HeaderBlockData, TimelineEntry, TagCloudCategory, ListItem, ProjectEntry, CertificateEntry, Localizable } from '@/types/blocks';
import { getPdfFontFamily } from './fonts';

function resolveLocalizable(value: Localizable<string>, locale?: string): string {
  if (typeof value === 'string') return value;
  if (locale && value[locale]) return value[locale];
  return Object.values(value)[0] || '';
}

interface DocumentProps {
  paginationResult: PaginationResult;
  config: TemplateConfig;
  typography?: TypographyConfig;
  locale?: string;
}

export function ResumePdfDocument({ paginationResult, config, typography, locale }: DocumentProps) {
  const typo = typography || DEFAULT_TYPOGRAPHY;
  const fontFamily = getPdfFontFamily(config.font.family);

  const styles = StyleSheet.create({
    page: {
      paddingTop: typo.margins.top * 2.835,
      paddingBottom: typo.margins.bottom * 2.835,
      paddingLeft: typo.margins.left * 2.835,
      paddingRight: typo.margins.right * 2.835,
      fontFamily,
      fontSize: config.font.bodySize,
      color: config.colors.text,
      lineHeight: typo.lineHeight,
    },
    headerContainer: {
      textAlign: 'center',
      marginBottom: 12,
      borderBottomWidth: 2,
      borderBottomColor: config.colors.primary,
      paddingBottom: 10,
    },
    headerName: {
      fontSize: config.font.headingSize,
      fontWeight: 'bold',
      marginBottom: 3,
      color: config.colors.text,
    },
    headerContact: {
      fontSize: 9,
      color: config.colors.secondary,
    },
    sectionHeading: {
      fontSize: 12,
      fontWeight: 'bold',
      textTransform: 'uppercase',
      borderBottomWidth: 1,
      borderBottomColor: '#D1D5DB',
      paddingBottom: 2,
      marginBottom: 5,
      color: config.colors.primary,
    },
    entryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
    },
    entryTitle: {
      fontSize: config.font.bodySize,
      fontWeight: 'bold',
      color: config.colors.text,
    },
    entryDate: {
      fontSize: 9,
      color: config.colors.secondary,
    },
    entrySubtitle: {
      fontSize: config.font.bodySize,
      color: config.colors.secondary,
      fontStyle: 'italic',
    },
    bulletItem: {
      fontSize: config.font.bodySize,
      color: config.colors.text,
      paddingLeft: 14,
      marginBottom: 1,
    },
    paragraph: {
      fontSize: config.font.bodySize,
      color: config.colors.text,
    },
    tagLine: {
      fontSize: config.font.bodySize,
      color: config.colors.text,
    },
    projectTech: {
      fontSize: 9,
      color: config.colors.secondary,
      marginTop: 2,
    },
  });

  const renderAtom = (pa: PlacedAtom, isFirst: boolean) => {
    const { atom } = pa;
    const marginTop = isFirst ? 0 : pa.adjustedSpacing * 0.75;
    switch (atom.type) {
      case 'header': {
        const data = atom.data as HeaderBlockData;
        const contactItems = [
          data.email,
          data.phone,
          resolveLocalizable(data.location, locale),
          data.linkedIn,
          data.website,
        ].filter(Boolean);
        return (
          <View key={atom.id} style={[styles.headerContainer, { marginTop }]}>
            <Text style={styles.headerName}>
              {resolveLocalizable(data.fullName, locale) || 'Your Name'}
            </Text>
            <Text style={styles.headerContact}>{contactItems.join(' | ')}</Text>
          </View>
        );
      }
      case 'sectionHeading': {
        const data = atom.data as { label: Localizable<string> };
        return (
          <View key={atom.id} style={{ marginTop }}>
            <Text style={styles.sectionHeading}>
              {resolveLocalizable(data.label, locale)}
            </Text>
          </View>
        );
      }
      case 'timelineEntry': {
        const entry = atom.data as TimelineEntry;
        const description = resolveLocalizable(entry.description, locale);
        const bullets = description ? description.split('\n').filter(Boolean) : [];
        return (
          <View key={atom.id} style={{ marginTop }}>
            <View style={styles.entryRow}>
              <Text style={styles.entryTitle}>
                {resolveLocalizable(entry.title, locale) || 'Title'}
              </Text>
              <Text style={styles.entryDate}>
                {entry.startDate} - {entry.endDate || 'Present'}
              </Text>
            </View>
            <Text style={styles.entrySubtitle}>
              {resolveLocalizable(entry.subtitle, locale) || 'Organization'}
              {entry.meta ? ` — ${entry.meta}` : ''}
            </Text>
            {bullets.map((line, i) => (
              <Text key={i} style={styles.bulletItem}>• {line}</Text>
            ))}
          </View>
        );
      }
      case 'textParagraph': {
        const data = atom.data as { content: string };
        return (
          <View key={atom.id} style={{ marginTop }}>
            <Text style={styles.paragraph}>{data.content}</Text>
          </View>
        );
      }
      case 'tagGroup': {
        const cat = atom.data as TagCloudCategory;
        const label = resolveLocalizable(cat.category, locale);
        return (
          <View key={atom.id} style={{ marginTop }}>
            <Text style={styles.tagLine}>
              {label ? `${label}: ` : ''}{cat.items.join(', ')}
            </Text>
          </View>
        );
      }
      case 'listItem': {
        const item = atom.data as ListItem;
        return (
          <View key={atom.id} style={{ marginTop }}>
            <Text style={styles.bulletItem}>• {resolveLocalizable(item.text, locale)}</Text>
          </View>
        );
      }
      case 'projectEntry': {
        const entry = atom.data as ProjectEntry;
        const desc = resolveLocalizable(entry.description, locale);
        return (
          <View key={atom.id} style={{ marginTop }}>
            <View style={styles.entryRow}>
              <Text style={styles.entryTitle}>
                {resolveLocalizable(entry.name, locale)}
                {entry.url ? `  ${entry.url}` : ''}
              </Text>
              {(entry.startDate || entry.endDate) && (
                <Text style={styles.entryDate}>
                  {entry.startDate}{entry.endDate ? ` - ${entry.endDate}` : ''}
                </Text>
              )}
            </View>
            {desc && <Text style={styles.paragraph}>{desc}</Text>}
            {entry.technologies.length > 0 && (
              <Text style={styles.projectTech}>{entry.technologies.join(' · ')}</Text>
            )}
          </View>
        );
      }
      case 'certificateEntry': {
        const entry = atom.data as CertificateEntry;
        return (
          <View key={atom.id} style={{ marginTop }}>
            <View style={styles.entryRow}>
              <Text style={styles.entryTitle}>{resolveLocalizable(entry.name, locale)}</Text>
              <Text style={styles.entryDate}>{entry.date}</Text>
            </View>
            <Text style={styles.entrySubtitle}>
              {resolveLocalizable(entry.issuer, locale)}
              {entry.url ? `  ${entry.url}` : ''}
            </Text>
          </View>
        );
      }
      default:
        return null;
    }
  };

  return (
    <Document>
      {paginationResult.pages.map((page) => (
        <Page key={page.pageIndex} size="A4" style={styles.page}>
          {page.atoms.map((pa, idx) => renderAtom(pa, idx === 0))}
        </Page>
      ))}
    </Document>
  );
}
