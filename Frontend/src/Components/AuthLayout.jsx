import harvest from "../assets/farm-harvest.jpg";

// Give sign-in and registration the same layout, with room for the form.
const AuthLayout = ({ title, children }) => {
  return (
    <div className="site-container page-shell">
      <div className="panel auth-layout mx-auto">
        <div className="auth-photo" aria-hidden="true"><img src={harvest} alt="" /></div>
        <div className="auth-form">
          <h1 className="section-title mb-6">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
