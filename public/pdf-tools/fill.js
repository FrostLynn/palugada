import { PDFDocument, pdfBlob } from './document.js'

const { PDFCheckBox, PDFTextField, PDFRadioGroup, PDFDropdown, PDFOptionList } = window.PDFLib

export async function mount(root, file) {
  const pdf = await PDFDocument.load(file.data)
  const fields = pdf.getForm().getFields()
  const controls = []
  for (const field of fields) {
    if (field.isReadOnly()) continue
    const label = document.createElement('label')
    label.textContent = field.getName() + ' '
    let input
    if (field instanceof PDFCheckBox) {
      input = document.createElement('input')
      input.type = 'checkbox'
      input.checked = field.isChecked()
    } else if (field instanceof PDFTextField) {
      input = document.createElement(field.isMultiline() ? 'textarea' : 'input')
      if (field.isPassword()) input.type = 'password'
      input.value = field.getText() ?? ''
      if (field.getMaxLength()) input.maxLength = field.getMaxLength()
    } else if (field instanceof PDFDropdown || field instanceof PDFOptionList || field instanceof PDFRadioGroup) {
      input = document.createElement('select')
      const selected = field.getSelected()
      input.multiple = field.isMultiselect?.() ?? false
      if (!input.multiple) input.add(new Option('Pilih…', ''))
      for (const option of field.getOptions()) {
        const active = Array.isArray(selected) ? selected.includes(option) : selected === option
        input.add(new Option(option, option, active, active))
      }
    } else continue
    label.append(input)
    root.append(label)
    controls.push({ field, input })
  }
  if (!controls.length) throw new Error('PDF ini tidak memiliki kolom AcroForm yang bisa diisi.')
  root.read = () => controls.map(({ field, input }) => ({
    name: field.getName(),
    value: input.type === 'checkbox' ? input.checked : input.multiple
      ? Array.from(input.selectedOptions, item => item.value) : input.value
  }))
}

export async function processPdf(file, _, { edit }) {
  const pdf = await PDFDocument.load(file.data)
  const form = pdf.getForm()
  for (const { name, value } of edit) {
    const field = form.getField(name)
    if (field instanceof PDFCheckBox) {
      if (value) field.check()
      else field.uncheck()
    } else if (field instanceof PDFTextField) field.setText(value)
    else if (!value.length) field.clear()
    else field.select(value)
  }
  return pdfBlob(pdf)
}
