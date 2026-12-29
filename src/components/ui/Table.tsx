import * as React from 'react'
import { cn } from '@/lib/utils'

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  children?: React.ReactNode
}

export function Table({ className, children, ...props }: TableProps) {
  return (
    <div className="w-full overflow-auto rounded-md border border-slate-200">
      <table
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      >
        {children}
      </table>
    </div>
  )
}

export interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode
}

export function TableHeader({
  className,
  ...props
}: TableHeaderProps) {
  return (
    <thead
      className={cn('[&_tr]:border-b', className)}
      {...props}
    />
  )
}

export interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode
}

export function TableBody({
  className,
  ...props
}: TableBodyProps) {
  return (
    <tbody
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
}

export interface TableFooterProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode
}

export function TableFooter({
  className,
  ...props
}: TableFooterProps) {
  return (
    <tfoot
      className={cn('[&_tr]:border-b [&_tr:last-child]:border-0', className)}
      {...props}
    />
  )
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children?: React.ReactNode
}

export function TableRow({ className, ...props }: TableRowProps) {
  return (
    <tr
      className={cn(
        'border-b transition-colors hover:bg-slate-50/50 data-[state=selected]:bg-slate-100',
        className
      )}
      {...props}
    />
  )
}

export interface TableHeadProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode
}

export function TableHead({
  className,
  children,
  ...props
}: TableHeadProps) {
  return (
    <th
      className={cn(
        'h-11 px-4 text-left align-middle font-medium text-slate-600 [&:has([role=checkbox])]:pr-0',
        className
      )}
      {...props}
    >
      {children}
    </th>
  )
}

export interface TableCellProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode
}

export function TableCell({ className, ...props }: TableCellProps) {
  return (
    <td
      className={cn('p-4 align-middle [&:has([role=checkbox])]:pr-0', className)}
      {...props}
    />
  )
}

export interface TableCaptionProps extends React.HTMLAttributes<HTMLTableCaptionElement> {
  children?: React.ReactNode
}

export function TableCaption({
  className,
  ...props
}: TableCaptionProps) {
  return (
    <caption
      className={cn('mt-4 text-sm text-slate-500', className)}
      {...props}
    />
  )
}
