import React, { useState, useCallback } from 'react'
import { Button, Input, Tooltip, Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import {
  LeftOutlined,
  RightOutlined,
  PlusOutlined,
  SearchOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  CalendarOutlined,
} from '@ant-design/icons'
import { useCalendarStore } from '../../store/calendarStore'
import { useEventStore } from '../../store/eventStore'
import { formatHeader } from '../../utils/dateUtils'
import type { ViewType } from '../../types'

const Header: React.FC = () => {
  const { viewType, currentDate, setViewType, goPrev, goNext, goToToday } = useCalendarStore()
  const { openCreateModal, searchEvents, clearSearch, setSearchKeyword, searchKeyword } = useEventStore()
  const [searchVisible, setSearchVisible] = useState(false)

  const handleSearch = useCallback((value: string) => {
    setSearchKeyword(value)
    searchEvents(value)
  }, [searchEvents, setSearchKeyword])

  const viewItems: MenuProps['items'] = [
    {
      key: 'month',
      icon: <AppstoreOutlined />,
      label: '月视图',
    },
    {
      key: 'week',
      icon: <UnorderedListOutlined />,
      label: '周视图',
    },
    {
      key: 'day',
      icon: <CalendarOutlined />,
      label: '日视图',
    },
  ]

  const viewLabels: Record<ViewType, string> = {
    month: '月',
    week: '周',
    day: '日',
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shrink-0">
      {/* 左侧：导航 */}
      <div className="flex items-center gap-2">
        <Button onClick={goToToday} size="middle">今天</Button>
        <div className="flex items-center">
          <Button
            icon={<LeftOutlined />}
            onClick={goPrev}
            type="text"
            size="middle"
          />
          <Button
            icon={<RightOutlined />}
            onClick={goNext}
            type="text"
            size="middle"
          />
        </div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 min-w-[180px]">
          {formatHeader(currentDate, viewType)}
        </h2>
      </div>

      {/* 右侧：搜索 + 视图切换 + 新建 */}
      <div className="flex items-center gap-2">
        {/* 搜索 */}
        {searchVisible ? (
          <Input
            prefix={<SearchOutlined className="text-gray-400" />}
            placeholder="搜索事件..."
            value={searchKeyword}
            onChange={(e) => handleSearch(e.target.value)}
            onBlur={() => {
              if (!searchKeyword) setSearchVisible(false)
            }}
            onPressEnter={() => {
              if (!searchKeyword) {
                setSearchVisible(false)
                clearSearch()
              }
            }}
            allowClear
            onClear={() => {
              setSearchVisible(false)
              clearSearch()
            }}
            autoFocus
            className="w-48"
          />
        ) : (
          <Tooltip title="搜索事件">
            <Button
              icon={<SearchOutlined />}
              type="text"
              onClick={() => setSearchVisible(true)}
            />
          </Tooltip>
        )}

        {/* 视图切换 */}
        <Dropdown
          menu={{
            items: viewItems,
            selectedKeys: [viewType],
            onClick: ({ key }) => setViewType(key as ViewType),
          }}
          trigger={['click']}
        >
          <Button>
            {viewLabels[viewType]}视图
          </Button>
        </Dropdown>

        {/* 新建事件 */}
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => openCreateModal()}
        >
          新建事件
        </Button>
      </div>
    </div>
  )
}

export default Header
