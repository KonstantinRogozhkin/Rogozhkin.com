import { Fragment, ReactNode } from 'react';

/** A paragraph may contain **bold** and [text](url). The figure block marks the chart position. */
export type Block = string | { heading: string } | { table: string[][] } | { figure: true };

interface InlineProps {
  text: string;
  link: string;
}

export function Inline({ text, link }: InlineProps) {
  return (
    <>
      {text.split(/(\*\*.+?\*\*|\[.+?\]\(.+?\))/).map((part, i) => {
        const [, label, href] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
        if (href) {
          return (
            <a key={i} className={link} href={href}>
              {label}
            </a>
          );
        }
        return part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part;
      })}
    </>
  );
}

interface BlocksProps {
  blocks: Block[];
  figure: ReactNode;
  link: string;
}

export function Blocks({ blocks, figure, link }: BlocksProps) {
  return (
    <>
      {blocks.map((block, i) => {
        if (typeof block === 'string') {
          return (
            <p key={i} className={i === 0 ? 'text-xl font-medium sm:text-2xl sm:leading-snug' : ''}>
              <Inline text={block} link={link} />
            </p>
          );
        }
        if ('heading' in block) {
          return (
            <h2 key={i} className='pt-4 text-2xl font-semibold leading-snug sm:text-3xl'>
              {block.heading}
            </h2>
          );
        }
        if ('table' in block) {
          const [head, ...rows] = block.table;
          const cell = (text: string) => <Inline text={text} link={link} />;
          return (
            <table key={i} className='w-full text-base tabular-nums sm:text-lg'>
              <thead>
                <tr className='border-b border-current/40'>
                  {head.map((text, c) => (
                    <th
                      key={text}
                      scope='col'
                      className={`py-2 font-semibold ${c ? 'pl-3 text-right' : 'text-left'}`}
                    >
                      {cell(text)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, ...values]) => (
                  <tr key={name} className='border-b border-current/20'>
                    <th scope='row' className='py-2 text-left font-normal'>
                      {cell(name)}
                    </th>
                    {values.map((text, c) => (
                      <td key={c} className='py-2 pl-3 text-right'>
                        {cell(text)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        return <Fragment key={i}>{figure}</Fragment>;
      })}
    </>
  );
}
