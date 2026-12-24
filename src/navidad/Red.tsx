import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Qué hacer si algo de adentro falla (por ejemplo, cerrar esa parte). */
  onFalla?: () => void;
  /** Qué mostrar en su lugar. Sin esto, esa parte simplemente desaparece. */
  aviso?: ReactNode;
}

/** Red de seguridad: si una parte falla, el resto del barrio sigue en pie. */
export class Red extends Component<Props, { cayo: boolean }> {
  state = { cayo: false };
  static getDerivedStateFromError() {
    return { cayo: true };
  }
  componentDidCatch(error: unknown) {
    console.error('Navidad:', error);
    this.props.onFalla?.();
  }
  render() {
    return this.state.cayo ? (this.props.aviso ?? null) : this.props.children;
  }
}
