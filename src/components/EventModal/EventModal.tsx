import React, { useEffect } from 'react'
import { Modal, Form, Input, DatePicker, Select, Button, Popconfirm, Space } from 'antd'
import dayjs from 'dayjs'
import { useEventStore } from '../../store/eventStore'
import { COLOR_OPTIONS } from '../../utils/colorUtils'
import type { CreateEventInput, EventColor, ReminderType } from '../../types'

const { TextArea } = Input
const { RangePicker } = DatePicker

const REMINDER_OPTIONS = [
  { value: 'none',  label: '不提醒' },
  { value: '15min', label: '提前 15 分钟' },
  { value: '1hour', label: '提前 1 小时' },
  { value: '1day',  label: '提前 1 天' },
]

const EventModal: React.FC = () => {
  const { modalOpen, editingEvent, defaultDate, closeModal, createEvent, updateEvent, deleteEvent } = useEventStore()
  const [form] = Form.useForm()

  const isEditing = !!editingEvent

  // 每次打开弹窗时重置表单
  useEffect(() => {
    if (modalOpen) {
      if (isEditing && editingEvent) {
        form.setFieldsValue({
          title: editingEvent.title,
          timeRange: [dayjs(editingEvent.startTime), dayjs(editingEvent.endTime)],
          color: editingEvent.color,
          reminder: editingEvent.reminder,
          description: editingEvent.description,
        })
      } else {
        const start = defaultDate ? dayjs(defaultDate) : dayjs()
        const end = start.add(1, 'hour')
        form.resetFields()
        form.setFieldsValue({
          color: 'blue',
          reminder: 'none',
          timeRange: [start, end],
        })
      }
    }
  }, [modalOpen, editingEvent, defaultDate, form, isEditing])

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      const [start, end] = values.timeRange as [dayjs.Dayjs, dayjs.Dayjs]

      const input: CreateEventInput = {
        title: values.title,
        startTime: start.valueOf(),
        endTime: end.valueOf(),
        color: values.color as EventColor,
        reminder: values.reminder as ReminderType,
        description: values.description || '',
      }

      if (isEditing && editingEvent) {
        await updateEvent(editingEvent.id, input)
      } else {
        await createEvent(input)
      }
      closeModal()
    } catch {
      // 表单验证失败，不关闭
    }
  }

  const handleDelete = async () => {
    if (editingEvent) {
      await deleteEvent(editingEvent.id)
      closeModal()
    }
  }

  return (
    <Modal
      title={isEditing ? '编辑事件' : '新建事件'}
      open={modalOpen}
      onCancel={closeModal}
      footer={
        <div className="flex justify-between items-center">
          {isEditing ? (
            <Popconfirm
              title="确认删除"
              description="确定要删除这个事件吗？"
              onConfirm={handleDelete}
              okText="删除"
              cancelText="取消"
              okButtonProps={{ danger: true }}
            >
              <Button danger>删除事件</Button>
            </Popconfirm>
          ) : (
            <div />
          )}
          <Space>
            <Button onClick={closeModal}>取消</Button>
            <Button type="primary" onClick={handleOk}>
              {isEditing ? '保存' : '创建'}
            </Button>
          </Space>
        </div>
      }
      width={520}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        className="mt-4"
      >
        <Form.Item
          name="title"
          label="事件标题"
          rules={[{ required: true, message: '请输入事件标题' }]}
        >
          <Input placeholder="输入标题..." size="large" autoFocus />
        </Form.Item>

        <Form.Item
          name="timeRange"
          label="时间"
          rules={[{ required: true, message: '请选择时间范围' }]}
        >
          <RangePicker
            showTime={{ format: 'HH:mm' }}
            format="YYYY-MM-DD HH:mm"
            className="w-full"
            size="large"
          />
        </Form.Item>

        <Form.Item name="color" label="颜色标签">
          <Select size="large">
            {COLOR_OPTIONS.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getColorHex(opt.value) }}
                  />
                  {opt.label}
                </div>
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="reminder" label="提醒">
          <Select size="large">
            {REMINDER_OPTIONS.map((opt) => (
              <Select.Option key={opt.value} value={opt.value}>
                {opt.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="description" label="备注">
          <TextArea
            rows={3}
            placeholder="添加描述..."
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}

// 辅助：颜色值映射
function getColorHex(color: string): string {
  const map: Record<string, string> = {
    blue: '#3b82f6',
    green: '#22c55e',
    red: '#ef4444',
    orange: '#f97316',
    purple: '#a855f7',
    teal: '#14b8a6',
  }
  return map[color] || '#3b82f6'
}

export default EventModal
