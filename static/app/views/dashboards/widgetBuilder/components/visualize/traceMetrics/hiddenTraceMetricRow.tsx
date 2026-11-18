import styled from '@emotion/styled';

import {Container, Flex} from '@sentry/scraps/layout';

import type {QueryFieldValue} from 'sentry/utils/discover/fields';
import {
  FieldBar,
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
  const traceMetric = extractTraceMetricFromColumn(row.field) ?? {name: '', type: ''};
  const filter = getTraceMetricFunctionParts(row.field)?.filter ?? '';

  return (
    <HiddenRow gap="xs" width="100%" data-test-id="hidden-metric-row">
      {indent && <DragHandleSpacer />}
      <FieldRow>
        <FieldBar>
          <Flex gap="md" align="center" width="100%" minWidth="0">
            <Flex flex="3" gap="md" align="center" minWidth="0">
              <RowLabel label={label} hidden disabled={disabled} onToggle={onShow} />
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
