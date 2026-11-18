import type {ReactNode} from 'react';
import {useTheme} from '@emotion/react';
import styled from '@emotion/styled';
import {IconDelete} from '@sentry/icons/delete';

import {Button} from '@sentry/scraps/button';
import {Container, Flex} from '@sentry/scraps/layout';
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
import type {TraceMetric} from 'sentry/views/explore/metrics/metricQuery';
import {MetricFilterBar} from 'sentry/views/explore/metrics/metricToolbar/filter';

import {MetricSelectRow} from './metricSelectRow';
import {RowLabel} from './rowLabel';
import type {HiddenTraceMetricRow as HiddenTraceMetricRowData} from './unifiedEquations';

interface TraceMetricRowProps {
  /**
   * The metric selector or the equation input.
   */
  children: ReactNode;
  /**
   * Alias input, shown to the right of the control.
   */
  alias?: ReactNode;
  /**
   * Buttons shown to the right of the row, on the control line.
   */
  extras?: ReactNode;
  /**
   * Per-row filter shown under the control. Equation rows have none.
   */
  filter?: {
    onSearch: (query: string) => void;
    query: string;
    traceMetric: TraceMetric;
    disabled?: boolean;
  };
  /**
   * Row letter (A, B, ƒ1, ...).
   */
  label?: ReactNode;
}

/**
 * One row of the trace metrics visualize list: the row letter, the control,
 * the alias, and the filter bar beneath. Visible and hidden rows share it so
 * they line up.
 */
export function TraceMetricRow({
  label,
  children,
  alias,
  filter,
  extras,
}: TraceMetricRowProps) {
  return (
    <FieldRow>
      <FieldBar data-testid="field-bar">
        <Flex gap="md" align="center" width="100%" minWidth="0">
          <Flex flex="3" gap="md" align="center" minWidth="0">
            {label}
            <Container flex="1" minWidth="0">
              {children}
            </Container>
          </Flex>
          {alias && (
            <Container flex="1" minWidth="0">
              {alias}
            </Container>
          )}
        </Flex>
        {filter && (
          <Container width="100%" minWidth="0">
            <MetricFilterBar
              traceMetric={filter.traceMetric}
              query={filter.query}
              disabled={filter.disabled}
              portalTarget={document.body}
              onSearch={filter.onSearch}
            />
          </Container>
        )}
      </FieldBar>
      {extras && (
        <FieldExtras compact>
          <Flex gap="md" align="center" alignSelf="start">
            {extras}
          </Flex>
        </FieldExtras>
      )}
    </FieldRow>
  );
}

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

  return (
    <HiddenRow gap="xs" width="100%" data-test-id="hidden-metric-row">
      {indent && <DragHandleSpacer />}
      <TraceMetricRow
        label={<RowLabel label={label} hidden disabled={disabled} onToggle={onShow} />}
        filter={{
          traceMetric: extractTraceMetricFromColumn(row.field) ?? {name: '', type: ''},
          query: getTraceMetricFunctionParts(row.field)?.filter ?? '',
          disabled,
          onSearch: nextFilter =>
            onFieldChange(applyTraceMetricAggregateFilter(row.field, nextFilter)),
        }}
        extras={
          <Flex align="center" height={theme.form.md.height}>
            <Tooltip
              title={t(
                'This series is only used in an equation. Remove it from the equation to delete it.'
              )}
            >
              <Button
                variant="transparent"
                icon={<IconDelete />}
                size="zero"
                disabled
                aria-label={t('Remove field')}
              />
            </Tooltip>
          </Flex>
        }
      >
        <MetricSelectRow
          disabled={!!disabled}
          field={row.field}
          index={-1}
          onFieldChange={onFieldChange}
        />
      </TraceMetricRow>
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
