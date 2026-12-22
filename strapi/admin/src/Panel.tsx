import { Box, Flex, Link, Typography } from "@strapi/design-system";
import { CheckCircle, WarningCircle, CrossCircle } from "@strapi/icons";
import { useForm } from "@strapi/strapi/admin";
import type { PanelComponent } from "@strapi/content-manager/strapi-admin";
import { CALDRIN_URL, runChecks, type Check } from "./checks";
import { extractContent } from "./extract";

const COLOR = { pass: "success600", warn: "warning600", fail: "danger600" } as const;
const ICON = { pass: CheckCircle, warn: WarningCircle, fail: CrossCircle };

function Row({ check }: { check: Check }) {
  const Icon = ICON[check.status];
  return (
    <Flex gap={2} alignItems="flex-start" width="100%">
      <Box paddingTop="2px" color={COLOR[check.status]}>
        <Icon width="1.6rem" height="1.6rem" fill="currentColor" aria-hidden />
      </Box>
      <Flex direction="column" alignItems="flex-start" gap={1}>
        <Typography variant="omega" fontWeight="semiBold">
          {check.label}
        </Typography>
        <Typography variant="pi" textColor="neutral600">
          {check.detail}
        </Typography>
      </Flex>
    </Flex>
  );
}

function Checks({ fallback }: { fallback: Record<string, unknown> }) {
  // Live values while editing; the saved document when the form isn't reachable.
  const values = useForm("CaldrinContentCheck", (state) => state.values, false) ?? fallback;
  const checks = runChecks(extractContent(values as Record<string, unknown>));
  const passed = checks.filter((c) => c.status === "pass").length;

  return (
    <Flex direction="column" alignItems="flex-start" gap={3} width="100%">
      <Typography variant="pi" textColor="neutral600">
        {passed} of {checks.length} checks pass. Updates as you edit.
      </Typography>
      {checks.map((check) => (
        <Row key={check.id} check={check} />
      ))}
      <Typography variant="pi" textColor="neutral600">
        These checks run in your browser and send nothing anywhere. To see whether ChatGPT and other
        AI assistants mention your site, try{" "}
        <Link href={`${CALDRIN_URL}?utm_source=strapi-plugin`} isExternal>
          Caldrin Search
        </Link>
        .
      </Typography>
    </Flex>
  );
}

export const ContentCheckPanel: PanelComponent = ({ document }) => ({
  title: "Content check",
  content: <Checks fallback={(document ?? {}) as Record<string, unknown>} />,
});
