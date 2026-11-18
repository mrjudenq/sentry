import {useTheme} from '@emotion/react';
import styled from '@emotion/styled';
import {IconHide} from '@sentry/icons/hide';

import {Button} from '@sentry/scraps/button';
import {Container, Flex, Stack} from '@sentry/scraps/layout';
import {Tooltip} from '@sentry/scraps/tooltip';

import {t} from 'sentry/locale';
import type {QueryFieldValue} from 'sentry/utils/discover/fields';
import {
  FieldBar,
  FieldExtras,
  FieldRow,
} from 'sentry/views/dashboards/widgetBuilder/components/visualize/utils';
import {
  applyTraceMetricAggregateFilter,
  extractTraceMetricFromColumn,
  getTraceMetricFunctionParts,
} from 'sentry/views/dashboards/widgetBuilder/utils/buildTraceMetricAggregate';
import {MetricFilterBar} from 'sentry/views/explore/metrics/metricToolbar/filter';

import {MetricSelectRow} from './metricSelectRow';
import {RowLabel} from './rowLabel';
import type {HiddenTraceMetricRow as HiddenTraceMetricRowData} from './unifiedEquations';

interface HiddenTraceMetricRowProps {
  label: string;
  onFieldChange: (field: QueryFieldValue) => void;
  onShow: () => void;
  row: HiddenTraceMetricRowData;
  disabled?: boolean;
  /**
   * Leave room for the drag handle the visible rows render.
   */
  indent?: boolean;
}

/**
 * A metric row that only feeds an equation. It is not plotted and not saved on
 * its own; edits rewrite the equation that references it.
 */
export function HiddenTraceMetricRow({
  row,
  label,
  disabled,
  indent,
  onFieldChange,
  onShow,
}: HiddenTraceMetricRowProps) {
  const theme = useTheme();
  const traceMetric = extractTraceMetricFromColumn(row.field) ?? {name: '', type: ''};
  const filter = getTraceMetricFunctionParts(row.field)?.filter ?? '';

  return (
    <HiddenRow gap="xs" width="100%" data-test-id="hidden-metric-row">
      {indent && <DragHandleSpacer />}
      <FieldRow>
        <FieldBar>
          <Flex gap="md" align="center" width="100%" minWidth="0">
            <Flex flex="3" gap="md" align="center" minWidth="0">
              <RowLabel label={label} muted />
              <Container flex="1" minWidth="0">
                <MetricSelectRow
                  disabled={!!disabled}
                  field={row.field}
                  index={-1}
                  onFieldChange={onFieldChange}
                />
              </Container>
            </Flex>
            {/* Matches the alias slot on visible rows so the selectors line up */}
            <Container flex="1" minWidth="0" />
          </Flex>
          <Container width="100%" minWidth="0">
            <MetricFilterBar
              traceMetric={traceMetric}
              query={filter}
              disabled={disabled}
              portalTarget={document.body}
              onSearch={nextFilter =>
                onFieldChange(applyTraceMetricAggregateFilter(row.field, nextFilter))
              }
            />
          </Container>
        </FieldBar>
        <FieldExtras compact>
          <Stack gap="md" alignSelf="start">
            {/* Keeps the show button on the filter bar line, like the hide button */}
            <Container height={theme.form.md.height} />
            <Flex align="center" height={theme.form.md.height}>
              <Tooltip title={t('Click to show this series in the chart.')}>
                <Button
                  variant="transparent"
                  icon={<IconHide />}
                  size="zero"
                  aria-label={t('Show series')}
                  disabled={disabled}
                  onClick={onShow}
                />
              </Tooltip>
            </Flex>
          </Stack>
        </FieldExtras>
      </FieldRow>
    </HiddenRow>
  );
}

const HiddenRow = styled(Flex)`
  opacity: 0.75;
`;

const DragHandleSpacer = styled('div')`
  flex-shrink: 0;
  width: 24px;
`;
