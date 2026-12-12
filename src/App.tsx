import React, { useEffect } from 'react'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import AppLayout from './components/Layout/AppLayout'
import { useEventStore } from './store/eventStore'
import 'dayjs/locale/zh-cn'
import dayjs from 'dayjs'

dayjs.locale('zh-cn')

const App: React.FC = () => {
  const { loadAllEvents } = useEventStore()

  // 应用启动时加载所有事件
  useEffect(() => {
    loadAllEvents()
  }, [loadAllEvents])

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#3b82f6',
          borderRadius: 8,
        },
      }}
    >
      <AppLayout />
    </ConfigProvider>
  )
}

export default App
