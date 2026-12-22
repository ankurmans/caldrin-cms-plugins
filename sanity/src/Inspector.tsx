import { CheckmarkCircleIcon } from "@sanity/icons/CheckmarkCircle";
import { CloseIcon } from "@sanity/icons/Close";
import { ErrorOutlineIcon } from "@sanity/icons/ErrorOutline";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { Box, Button, Card, Flex, Stack, Text } from "@sanity/ui";
import { useEffect, useMemo, useState } from "react";
import { useDocumentStore, type DocumentInspectorProps, type SanityDocument } from "sanity";
import { CALDRIN_URL, runChecks, type Check } from "./checks";
import { extractContent, type FieldConfig } from "./extract";

const TONE = { pass: "positive", warn: "caution", fail: "critical" } as const;
const ICON = { pass: CheckmarkCircleIcon, warn: WarningOutlineIcon, fail: ErrorOutlineIcon };

function useDocumentValue(documentId: string, documentType: string) {
  const store = useDocumentStore();
  const [value, setValue] = useState<SanityDocument | null>(null);
  useEffect(() => {
    const publishedId = documentId.replace(/^drafts\./, "");
    const subscription = store.pair
      .editState(publishedId, documentType)
      .subscribe((state) => setValue(state.draft ?? state.version ?? state.published));
    return () => subscription.unsubscribe();
  }, [store, documentId, documentType]);
  return value;
}

function Row({ check }: { check: Check }) {
  const Icon = ICON[check.status];
  return (
    <Card padding={3} radius={2} tone={TONE[check.status]} border>
      <Flex gap={3} align="flex-start">
        <Text size={2}>
          <Icon />
        </Text>
        <Stack gap={2} style={{ flex: 1 }}>
          <Text size={1} weight="semibold">
            {check.label}
          </Text>
          <Text size={1} muted>
            {check.detail}
          </Text>
        </Stack>
      </Flex>
    </Card>
  );
}

export function createInspector(fields: FieldConfig) {
  return function ContentCheckInspector({ documentId, documentType, onClose }: DocumentInspectorProps) {
    const doc = useDocumentValue(documentId, documentType);
    const checks = useMemo(
      () => (doc ? runChecks(extractContent(doc as Record<string, unknown>, fields)) : []),
      [doc],
    );
    const passed = checks.filter((c) => c.status === "pass").length;

    return (
      <Flex direction="column" height="fill">
        <Card borderBottom paddingX={3} paddingY={2}>
          <Flex align="center" gap={2}>
            <Box paddingLeft={1} style={{ flex: 1 }}>
              <Text size={1} weight="semibold">
                Content check
              </Text>
            </Box>
            <Button icon={CloseIcon} mode="bleed" onClick={onClose} aria-label="Close" />
          </Flex>
        </Card>
        <Box padding={3} style={{ flex: 1, overflow: "auto" }}>
          {doc ? (
            <Stack gap={3}>
              <Text size={1} muted>
                {passed} of {checks.length} checks pass. Updates as you edit.
              </Text>
              {checks.map((check) => (
                <Row key={check.id} check={check} />
              ))}
              <Card padding={3} radius={2} tone="transparent" border>
                <Text size={1}>
                  These checks run in your browser and send nothing anywhere. To see whether ChatGPT
                  and other AI assistants mention your site, try{" "}
                  <a href={`${CALDRIN_URL}?utm_source=sanity-plugin`} target="_blank" rel="noreferrer">
                    Caldrin Search
                  </a>
                  .
                </Text>
              </Card>
            </Stack>
          ) : (
            <Text size={1} muted>
              Loading…
            </Text>
          )}
        </Box>
      </Flex>
    );
  };
}
