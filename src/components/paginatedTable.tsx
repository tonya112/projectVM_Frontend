

import React from 'react';
import {Table, TableProps} from 'antd';
import type {ColumnsType } from 'antd/es/table';

export interface PaginatedTableProps<T> {
    rowSelection?: TableProps<T>['rowSelection'];
    data: T[];
    columns: ColumnsType<T>;
    total: number;
    currentPage: number;
    pageSize: number;
    onPageChange: (page: number, pageSize: number) => void;
    rowKey?: (record: T) => React.Key;
    loading?: boolean;
    showSizeChanger?: boolean;
    className?: string;
}

export function PaginatedTable<T extends { id: React.Key }>(props: PaginatedTableProps<T>) {
    const {
        rowSelection,
        data,
        columns,
        total,
        currentPage,
        pageSize,
        onPageChange,
        rowKey = (record: T) => (record as T).id,
        loading = false,
        showSizeChanger = true,
        className,
    } = props;
    return (
        <Table<T>
            rowSelection={{
                ...rowSelection,
                preserveSelectedRowKeys: true,
            }}
            className={className}
            dataSource={data}
            columns={columns}
            rowKey={rowKey}
            bordered
            loading={loading}
            pagination={{
                current: currentPage,
                pageSize: pageSize,
                total: total,
                showSizeChanger: showSizeChanger,
                showTotal: (total) => `Total ${total} items`,
            }}
            onChange={({ current = 1, pageSize = 10 }) => {
                onPageChange(current, pageSize);
            }}
        />
    );
}
