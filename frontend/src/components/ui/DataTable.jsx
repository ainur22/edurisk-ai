import { FileSpreadsheet } from 'lucide-react'
import './DataTable.css'

export default function DataTable({
  columns = [],
  data = [],
  rowKey = 'id',
  emptyMessage = 'Әзірге деректер жоқ'
}) {
  return (
    <div className="ui-table-wrapper">

      <table className="ui-table">

        <thead>
          <tr>
            {columns.map(column => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>

          {data.length === 0 ? (

            <tr>
              <td colSpan={Math.max(columns.length, 1)}>

                <div className="ui-table-empty">
                  <FileSpreadsheet size={44} />

                  <h3>{emptyMessage}</h3>

                  <p>
                    Деректер қосылғаннан кейін
                    осы жерде көрсетіледі
                  </p>
                </div>

              </td>
            </tr>

          ) : (

            data.map(row => (

              <tr key={row[rowKey]}>

                {columns.map(column => (

                  <td key={column.key}>

                    {column.render
                      ? column.render(row[column.key], row)
                      : row[column.key] ?? '—'}

                  </td>

                ))}

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>
  )
}